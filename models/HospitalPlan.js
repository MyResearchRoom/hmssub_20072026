"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class HospitalPlan extends Model {
    static associate(models) {
      HospitalPlan.belongsTo(models.Doctor, {
        foreignKey: "hospitalId",
        as: "hospital",
      });
      HospitalPlan.belongsTo(models.PlanVersion, {
        foreignKey: "planVersionId",
        as: "planVersion",
      });
    }
  }

  HospitalPlan.init(
    {
      hospitalId: { type: DataTypes.INTEGER, allowNull: false },
      planVersionId: { type: DataTypes.INTEGER, allowNull: false },
      status: {
        type: DataTypes.ENUM(
          "active",
          "expired",
          "expiringSoon",
          "upcoming",
          "cancelled",
          "stopped",
          "suspended"
        ),
        allowNull: false,
      },
      startDate: { type: DataTypes.DATE, allowNull: true },
      planExpiryDate: { type: DataTypes.DATE, allowNull: true },
      amountPaid: { type: DataTypes.DECIMAL, allowNull: false },
      baseAmount: { type: DataTypes.DECIMAL, allowNull: false },
      discountPercent: {
        type: DataTypes.DECIMAL,
        allowNull: true,
        defaultValue: 0,
      },
      credit: { type: DataTypes.DECIMAL, allowNull: true, defaultValue: 0 },
      durationMonths: { type: DataTypes.INTEGER, defaultValue: 1 },
      autoRenew: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      renewalCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      isPaid: {
        type: DataTypes.ENUM("paid", "pending", "overdue", "failed"),
        defaultValue: "pending",
      },
      paymentMethod: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      billingCycle: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      expiryReminderSentAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "HospitalPlan",
      tableName: "hospital_plans",
    }
  );

  return HospitalPlan;
};
