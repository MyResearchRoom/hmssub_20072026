const moment = require("moment-timezone");
const { Op, Sequelize } = require("sequelize");
const {
  Appointment,
  HospitalPlan,
  Patient,
  Plan,
  PlanVersion,
  Receptionist,
  SubDoctor,
} = require("../models");
const { max_receptionist, max_sub_doctor } = require("../config/config");

const DEFAULT_DOCTOR_LIMIT = Number(max_sub_doctor) || 5;
const DEFAULT_STAFF_LIMIT = Number(max_receptionist) || 5;
const DEFAULT_PATIENT_LIMIT = 500;
const DEFAULT_APPOINTMENT_LIMIT = 500;

const RESOURCE_CONFIG = {
  doctors: {
    label: "Doctor",
    limitField: "doctorLimit",
    defaultLimit: DEFAULT_DOCTOR_LIMIT,
    count: ({ activePlan, hospitalId, transaction }) =>
      SubDoctor.count({
        where: {
          addedBy: hospitalId,
          ...(activePlan?.startDate
            ? {
                createdAt: {
                  [Op.gte]: moment(activePlan.startDate)
                    .tz("Asia/Kolkata")
                    .toDate(),
                },
              }
            : {}),
        },
        transaction,
      }),
  },
  patients: {
    label: "Patient",
    limitField: "patientLimit",
    defaultLimit: DEFAULT_PATIENT_LIMIT,
    count: ({ activePlan, hospitalId, transaction }) =>
      Patient.count({
        where: {
          doctorId: hospitalId,
          ...(activePlan?.startDate
            ? {
                createdAt: {
                  [Op.gte]: moment(activePlan.startDate)
                    .tz("Asia/Kolkata")
                    .toDate(),
                },
              }
            : {}),
        },
        transaction,
      }),
  },
  staff: {
    label: "Staff",
    limitField: "staffLimit",
    defaultLimit: DEFAULT_STAFF_LIMIT,
    count: ({ activePlan, hospitalId, transaction }) =>
      Receptionist.count({
        where: {
          doctorId: hospitalId,
          ...(activePlan?.startDate
            ? {
                createdAt: {
                  [Op.gte]: moment(activePlan.startDate)
                    .tz("Asia/Kolkata")
                    .toDate(),
                },
              }
            : {}),
        },
        transaction,
      }),
  },
  appointments: {
    label: "Appointment",
    limitField: "dailyAppointmentLimit",
    defaultLimit: DEFAULT_APPOINTMENT_LIMIT,
    count: ({ activePlan, hospitalId, transaction }) =>
      Appointment.count({
        where: {
          doctorId: hospitalId,
          date: {
            [Op.between]: [
              moment().tz("Asia/Kolkata").startOf("day").toDate(),
              moment().tz("Asia/Kolkata").endOf("day").toDate(),
            ],
          },
        },
        transaction,
      }),
  },
};

const buildLimitResponse = ({ label, limit, used, planName }) => {
  const message = `You've reached your plan's ${label} limit (${used}/${limit}). Please upgrade your plan to add more.`;

  return {
    success: false,
    code: "PLAN_LIMIT_REACHED",
    error: message,
    message,
    details: {
      resource: label,
      used,
      limit,
      planName,
    },
  };
};

const getActivePlan = async (hospitalId, transaction) =>
  HospitalPlan.findOne({
    where: {
      hospitalId,
      status: { [Op.in]: ["active", "upcoming", "expiringSoon", "suspended", "expired"] },
    },
    include: [
      {
        model: PlanVersion,
        as: "planVersion",
        include: [{ model: Plan, as: "plan", attributes: ["planName"] }],
      },
    ],
    order: [
      [
        Sequelize.literal(`
          CASE 
            WHEN status = 'active' THEN 1
            WHEN status = 'upcoming' THEN 2
            WHEN status = 'expiringSoon' THEN 3
            WHEN status = 'suspended' THEN 4
            WHEN status = 'expired' THEN 5
            ELSE 6
          END
        `),
        "ASC",
      ],
      ["startDate", "DESC"],
      ["id", "DESC"],
    ],
    transaction,
  });

const checkPlanLimit = async ({ hospitalId, resource, transaction }) => {
  const config = RESOURCE_CONFIG[resource];

  if (!config) {
    throw new Error(`Unsupported subscription limit resource: ${resource}`);
  }

  const activePlan = await getActivePlan(hospitalId, transaction);

  if (!activePlan?.planVersion) {
    const used = await config.count({ activePlan: null, hospitalId, transaction });
    const limit = config.defaultLimit;

    if (used >= limit) {
      return {
        allowed: false,
        status: 403,
        response: buildLimitResponse({
          label: config.label,
          used,
          limit,
          planName: "Starter / Basic",
        }),
      };
    }

    return { allowed: true, used, limit };
  }

  const limit = Number(activePlan.planVersion[config.limitField]) || config.defaultLimit;
  const used = await config.count({ activePlan, hospitalId, transaction });

  if (used >= limit) {
    return {
      allowed: false,
      status: 403,
      response: buildLimitResponse({
        label: config.label,
        used,
        limit,
        planName: activePlan.planVersion.plan?.planName,
      }),
    };
  }

  return { allowed: true, used, limit };
};

module.exports = { checkPlanLimit };

