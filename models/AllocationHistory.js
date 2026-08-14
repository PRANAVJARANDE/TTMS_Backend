import { DataTypes } from "sequelize";

export const createAllocationHistoryModel = (sequelize) => {
  const AllocationHistory = sequelize.define("AllocationHistory", {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      allowNull: false,
    },
    assetID: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: "assetID",
    },
    allocated_To: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "allocated_To",
    },
    allocated_From: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "allocated_From",
    },
    allocated_Upto: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "allocated_Upto",
    },
  }, {
    tableName: "allocation_histories",
    timestamps: true,         
    createdAt: "createdAt",   
    updatedAt: "updatedAt",   
    underscored: false,
  });

  return AllocationHistory;
};
