const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Plan extends Model {
    static associate(models) {
      Plan.hasMany(models.PlanVersion, {
        foreignKey: "planId",
        as: "versions",
      });
    }
  }

  Plan.init(
    {
      planName: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      billingCycle: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Plan",
      tableName: "plans",
      timestamps: true,
      paranoid: true,
    }
  );

  return Plan;
};
