import Tools from "../models/Tools.js";
import userModel from "../models/userModel.js";
import moment from "moment"; 
import { allocationHistoryModel } from "../config/postgress.js";
import { toolsModel } from "../config/postgress.js";
import { sequelize } from "../config/postgress.js";



export const addToolsController = async (req, res) => {
  try {
    const {
      name,
      serial_No,
      remarks,
      gig_No1,
      gig_No2,
      status,
      purchase_Date,
    } = req.body;

    const { file } = req;

    const photo = file?.buffer || null;
    const contentType = file?.mimetype || null;

    const insertQuery = `
      INSERT INTO public.tools 
        ("name", "serial_No", "remarks", "gig_No1", "gig_No2", "photo", "status", "purchase_Date", "createdAt", "updatedAt") 
      VALUES 
        (:name, :serial_No, :remarks, :gig_No1, :gig_No2, :photo, :status, :purchase_Date, NOW(), NOW())
    `;

    await sequelize.query(insertQuery, {
      replacements: {
        name,
        serial_No,
        remarks,
        gig_No1: parseInt(gig_No1) || null,
        gig_No2: parseInt(gig_No2) || null,
        photo,
        status,
        purchase_Date,
      },
      type: sequelize.QueryTypes.INSERT,
    });

    res.status(201).send({
      success: true,
      message: "New tool successfully added",
    });
  } catch (error) {
    console.error("Error in adding tool:", error);
    res.status(500).send({
      success: false,
      message: "Error in adding tools",
      error,
    });
  }
};


export const getToolsController = async (req, res) => {
  try {
    const page = parseInt(req.body.page) || 1;       
    const limit = parseInt(req.body.limit) || 20;    
    const offset = (page - 1) * limit;
    const tools = await sequelize.query(
      `SELECT * FROM tools
       ORDER BY "assetID"
       LIMIT :limit OFFSET :offset`,
      {
        replacements: { limit, offset },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    const totalResult = await sequelize.query(
      `SELECT COUNT(*) AS count FROM tools`,
      { type: sequelize.QueryTypes.SELECT }
    );
    const total = parseInt(totalResult[0].count, 10);

    res.status(200).send({
      success: true,
      count: tools.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      message: "Paginated tools",
      tools,
    });
  } catch (error) {
    console.error("getToolsController error:", error);
    res.status(500).send({
      success: false,
      message: "Error in fetching tools",
      error: error.message,
    });
  }
};

export const get_All_Allocated_Tools = async (req, res) => {
  try {
    const limit = 50;
    const page = req.params.page ? req.params.page : 1;
    const offset = (page - 1) * limit;
    const tools = await sequelize.query(
      `SELECT t.*
        FROM tools t
        LEFT JOIN allocation_histories ah ON t."assetID" = ah."assetID"
        WHERE ah."assetID" IS NOT NULL
        ORDER BY t."assetID"
        LIMIT :limit OFFSET :offset`,
      {
        replacements: { limit, offset },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if(tools.length==0)
    {
      return res.status(200).send({
        success: true,
        message: "No allocated Tools",
        tools,
      })
    }

    const totalResult = await sequelize.query(
      `SELECT t.*
        FROM tools t
        LEFT JOIN allocation_histories ah ON t."assetID" = ah."assetID"
        WHERE ah."assetID" IS NOT NULL`,
      { type: sequelize.QueryTypes.SELECT }
    );
    const total = parseInt(totalResult[0].count, 10);

    res.status(200).send({
      success: true,
      count: tools.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      message: "Paginated Allocated tools",
      tools,
    });
  } catch (error) {
    console.error("getToolsController error:", error);
    res.status(500).send({
      success: false,
      message: "Error in fetching allocated tools",
      error: error.message,
    });
  }
};

export const get_All_Non_Allocated_Tools = async (req, res) => {
  try {
    const limit = 50;
    const page = req.params.page ? req.params.page : 1;
    const offset = (page - 1) * limit;
    const tools = await sequelize.query(
      `SELECT t.*
        FROM tools t
        LEFT JOIN allocation_histories ah ON t."assetID" = ah."assetID"
        WHERE ah."assetID" IS NULL
        ORDER BY t."assetID"
        LIMIT :limit OFFSET :offset`,
      {
        replacements: { limit, offset },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    const totalResult = await sequelize.query(
      `SELECT t.*
        FROM tools t
        LEFT JOIN allocation_histories ah ON t."assetID" = ah."assetID"
        WHERE ah."assetID" IS NULL`,
      { type: sequelize.QueryTypes.SELECT }
    );
    const total = parseInt(totalResult[0].count, 10);

    res.status(200).send({
      success: true,
      count: tools.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      message: "Paginated Non Allocated tools",
      tools,
    });
  } catch (error) {
    console.error("getToolsController error:", error);
    res.status(500).send({
      success: false,
      message: "Error in fetching non-allocated tools",
      error: error.message,
    });
  }
};

export const get_Tools_By_Name = async (req, res) => {
  try {
    const searchTerm = req.body.name || "";
    const tools = await sequelize.query(
      `SELECT * FROM public.tools WHERE "name" ILIKE '%' || :searchTerm || '%'`,
      {
        replacements: { searchTerm },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.status(200).send({
      success: true,
      message: "Tools fetched successfully",
      tools,
    });
  } catch (error) {
    console.error("Error fetching tools by name:", error);
    res.status(500).send({
      success: false,
      message: "Error searching tools",
      error,
    });
  }
};

export const get_Tool_By_Asset_Id = async (req, res) => {
  try {
    const assetId_Term = parseInt(req.body.assetId); 

    if (isNaN(assetId_Term)) {
      return res.status(400).send({
        success: false,
        message: "Invalid asset ID",
      });
    }

    const tools = await sequelize.query(
      `SELECT * FROM public.tools WHERE "assetID" = :assetId_Term`,
      {
        replacements: { assetId_Term },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.status(200).send({
      success: true,
      message: "Tools fetched successfully",
      tools,
    });
  } catch (error) {
    console.error("Error fetching tools by asset ID:", error);
    res.status(500).send({
      success: false,
      message: "Error searching tools",
      error,
    });
  }
};

export const toolListController = async (req, res) => {
  try {
    const limit = 5;
    const page = req.params.page ? req.params.page : 1;
    const offset = (page - 1) * limit;
    const tools = await sequelize.query(
      `SELECT * FROM tools
       ORDER BY "assetID"
       LIMIT :limit OFFSET :offset`,
      {
        replacements: { limit, offset },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    const totalResult = await sequelize.query(
      `SELECT COUNT(*) AS count FROM tools`,
      { type: sequelize.QueryTypes.SELECT }
    );
    const total = parseInt(totalResult[0].count, 10);

    res.status(200).send({
      success: true,
      count: tools.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      message: "Paginated tools",
      tools,
    });
  } catch (error) {
    console.error("getToolsController error:", error);
    res.status(500).send({
      success: false,
      message: "Error in fetching tools",
      error: error.message,
    });
  }
};

export const toolCountController = async (req, res) => {
  try {
    const [result1] = await sequelize.query(`
      SELECT
      COUNT(*) AS total_tools
      FROM tools ;
    `);

    const [result2] = await sequelize.query(`
      SELECT
      COUNT(*) AS allocated_tools
      FROM allocation_histories;
    `);

    res.status(200).json({
      success: true,
      total: result1[0].total_tools,
      allocated: result2[0].allocated_tools,
      message: "Tool counts retrieved successfully",
    });
  } catch (error) {
    console.error("Error in toolCountController:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching tool counts",
      error: error.message,
    });
  }
};

export const getToolsNameController = async (req, res) => {
  try {
    const tools = await Tools.find({}).select("-photo");
    res.status(200).send({
      success: true,
      count: tools.length,
      message: "All tools",
      tools,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in getting all tools",
      error,
    });
  }
};

export const getToolsByAssetID = async (req, res) => {
  try {
    const query = `
      SELECT * 
      FROM public.tools AS p
      WHERE p."assetID" = :serialNumber;
    `;

    const [tool, metadata] = await sequelize.query(query, {
      replacements: { serialNumber: req.params.serial },
      type: sequelize.QueryTypes.SELECT, 
    });

    console.log(tool)

    if (!tool) {
      return res.status(404).send({
        success: false,
        message: "Tool not found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Get tool",
      tool: tool, 
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in getting tool",
      error,
    });
  }
};

export const getToolsSerialController = async (req, res) => {
  try {
    const tools = await Tools.find({ name: req.params.name }).select("-photo");
    res.status(200).send({
      success: true,
      message: "get serial number",
      tools,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in getting serail number",
      error,
    });
  }
};

export const updateStatusController = async (req, res) => {
  try {
    const tool = await Tools.findOneAndUpdate(
      { serialNumber: req.params.serial },
      { status: req.body.status, allocatedTo: req.body.allocatedTo },
      { new: true }
    ).select("-photo");
    res.status(200).send({
      success: true,
      message: "Status of tool updated",
      tool,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in updating status of tool",
      error,
    });
  }
};

export const updateCalliberationController = async (req, res) => {
  try {
    const today = moment().format("DD-MM-YYYY");
    const nextCalliberationDate = moment().add(10, "days").format("DD-MM-YYYY");

    const tool = await Tools.findOneAndUpdate(
      { serialNumber: req.params.serial },
      {
        calliberationDate: today,
        nextCalliberationDate: nextCalliberationDate,
      },
      { new: true }
    ).select("-photo");
    res.status(200).send({
      success: true,
      message: "calliberation date updated",
      tool,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in updating calliberation date",
      error,
    });
  }
};

export const bulkAuditController = async (req, res) => {
  try {
    console.log(req.body);
    res.status(200).send({
      success: true,
      message: "Bulk Audit Successfully done",
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in bulk audit",
      error,
    });
  }
};

export const toolAllocateController = async (req, res) => {
  try {
    const tool = await Tools.findOneAndUpdate(
      { serialNumber: req.body.serialNumber },
      {
        status: "Allocated",
        allocatedTo: req.body.allocatedTo,
        allocatedFrom: req.body.allocatedFrom
          ? new Date(req.body.allocatedFrom)
          : null,
        allocatedUpto: req.body.allocatedUpto
          ? new Date(req.body.allocatedUpto)
          : null,
      },
      { new: true }
    ).select("-photo");

    // Save allocation history
    await AllocationHistory.create({
      username: req.body.allocatedTo,
      toolsAllocated: [tool.name], // Store tool name
      allocatedFrom: req.body.allocatedFrom,
      allocatedUpto: req.body.allocatedUpto,
    });

    const user = await userModel
      .findOneAndUpdate(
        { username: req.body.allocatedTo },
        { $addToSet: { allocatedTools: tool._id } },
        { new: true }
      )
      .populate("allocatedTools");
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Tools Allocated Successfully",
      tool,
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Can`t Allocate",
      error,
    });
  }
};

export const getToolsPhotoController = async (req, res) => {
  try {
    const tool = await Tools.findById(req.params.tid).select("photo");
    if (tool.photo.data) {
      res.set("Content-type", tool.photo.contentType);
      return res.status(200).send(tool.photo.data);
    }
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in getting tool photo",
      error,
    });
  }
};

export const toolHandoverController = async (req, res) => {
  try {
    const { username, remarks } = req.body;

    // Find the user
    const user = await userModel.findOne({ username });

    if (!user) {
      return res.status(404).send({
        success: false,
        message: "User not found",
      });
    }

    // Deallocate all tools associated with this user
    const updatedTools = await Tools.updateMany(
      { _id: { $in: user.allocatedTools } },
      {
        $set: {
          status: "Available",
          allocatedTo: null,
          allocatedFrom: null,
          allocatedUpto: null,
        },
      }
    );

    user.allocatedTools = [];
    user.remarks = remarks || ""; 
    await user.save();

    res.status(200).send({
      success: true,
      message: "All tools successfully deallocated from user",
      updatedToolsCount: updatedTools.modifiedCount,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Can`t Handover",
      error,
    });
  }
};

export const toolsAllocationHistoryController = async (req, res) => {
  try {
    const [history, metadata] = await sequelize.query(`
      SELECT ah.*, u.name AS user_name, t.name AS tool_name
      FROM allocation_histories ah
      LEFT JOIN users u ON ah.user_id = u.id
      LEFT JOIN tools t ON ah.tool_id = t.id
      ORDER BY ah.created_at DESC
    `);

    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error('Error fetching tool allocation history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching history',
      error: error.message,
    });
  }
};