const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class PlanVersion extends Model {
    static associate(models) {
      PlanVersion.belongsTo(models.Plan, {
        foreignKey: "planId",
        as: "plan",
      });
    }
  }

  PlanVersion.init(
    {
      planId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      doctorLimit: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      staffLimit: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      patientLimit: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      dailyAppointmentLimit: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      baseMonthlyPrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      setupFee: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      versionNumber: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "PlanVersion",
      tableName: "plan_versions",
      timestamps: true,
    }
  );

  return PlanVersion;
};
