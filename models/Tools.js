import { DataTypes } from "sequelize";


export const createToolModel = (sequelize) => {
  const Tool = sequelize.define(
    "Tool",
    {
      assetID: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      serial_No: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      remarks: {
        type: DataTypes.TEXT,
      },
      gig_No1: {
        type: DataTypes.BIGINT,
      },
      gig_No2: {
        type: DataTypes.BIGINT,
      },
      photo: {
        type: DataTypes.BLOB("long"),
      },
      calibration_date: {
        type: DataTypes.DATE,
        field: "calibration_date ", 
      },
      next_calibration_date: {
        type: DataTypes.DATE,
        field: "next_calibration_date ",
      },
      status: {
        type: DataTypes.TEXT,
        defaultValue: "New device",
      },
      manufacturer: {
        type: DataTypes.TEXT,
        field: "manufacturer ",
      },
      purchase_Date: {
        type: DataTypes.DATE,
      },
    },
    {
      timestamps: true,
      tableName: "tools",
    }
  );

  // Optional: Adjust dates automatically
  Tool.beforeCreate((tool) => {
    if (!tool.calibration_date && tool.purchase_Date) {
      tool.calibration_date = tool.purchase_Date;
    }

    if (!tool.next_calibration_date && tool.calibration_date) {
      const calibrationDate = new Date(tool.calibration_date);
      const nextCalibrationDate = new Date(calibrationDate);
      nextCalibrationDate.setDate(calibrationDate.getDate() + 10);
      tool.next_calibration_date = nextCalibrationDate;
    }
  });

  return Tool;
};


import mongoose from "mongoose";

const tools = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    modelNumber: {
      type: String,
      required: true,
    },
    serialNumber: {
      type: String,
      required: true,
      unique: true,
    },
    // deviceId: {
    //   type: String,
    // },
    quantity: {
      type: Number,
    },
    qrcode: {
      type: String,
      required: true,
    },
    manufacturer: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      //required: true,
      default: "New Device",
    },
    purchaseDate: {
      type: String,
      required: true,
    },
    calliberationDate: {
      type: String,
    },
    nextCalliberationDate: {
      type: String,
    },
    allocatedTo: {
      type: String,
      ref: "User",
    },
    allocatedFrom: {
      type: Date,
    },
    allocatedUpto: {
      type: Date,
    },
    photo: {
      data: Buffer,
      contentType: String,
    },
  },
  { timestamps: true }
);

// this is for 1 year
// tools.pre("save", function (next) {
//   if (!this.calliberationDate) {
//     this.calliberationDate = this.purchaseDate;
//   }
//   if (!this.nextCalliberationDate) {
//     const [day, month, year] = this.purchaseDate.split("-");
//     const purchaseDate = new Date(`${year}-${month}-${day}`);
//     const nextCaliberationDate = new Date(
//       purchaseDate.setFullYear(purchaseDate.getFullYear() + 1)
//     );

//     // Format nextCaliberationDate as dd-mm-yyyy
//     const nextDay = String(nextCaliberationDate.getDate()).padStart(2, "0");
//     const nextMonth = String(nextCaliberationDate.getMonth() + 1).padStart(
//       2,
//       "0"
//     );
//     const nextYear = nextCaliberationDate.getFullYear();

//     this.nextCalliberationDate = `${nextDay}-${nextMonth}-${nextYear}`;
//   }
//   next();
// });

// this is for 10 days
tools.pre("save", function (next) {
  if (!this.calliberationDate) {
    this.calliberationDate = this.purchaseDate;
  }
  if (!this.nextCalliberationDate) {
    const [day, month, year] = this.calliberationDate.split("-");
    const calliberationDate = new Date(`${year}-${month}-${day}`);
    const nextCaliberationDate = new Date(calliberationDate);
    nextCaliberationDate.setDate(calliberationDate.getDate() + 10);

    // Format nextCaliberationDate as dd-mm-yyyy
    const nextDay = String(nextCaliberationDate.getDate()).padStart(2, "0");
    const nextMonth = String(nextCaliberationDate.getMonth() + 1).padStart(
      2,
      "0"
    );
    const nextYear = nextCaliberationDate.getFullYear();

    this.nextCalliberationDate = `${nextDay}-${nextMonth}-${nextYear}`;
  }
  next();
});

const Tools = mongoose.model("Tools", tools);

export default Tools;
