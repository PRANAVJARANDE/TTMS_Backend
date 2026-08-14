import express from "express";
import {
  addToolsController,
  bulkAuditController,
  get_All_Allocated_Tools,
  get_All_Non_Allocated_Tools,
  get_Tool_By_Asset_Id,
  get_Tools_By_Name,
  getToolsByAssetID,
  getToolsController,
  getToolsNameController,
  getToolsPhotoController,
  getToolsSerialController,
  toolAllocateController,
  toolCountController,
  toolHandoverController,
  toolListController,
  toolsAllocationHistoryController,
  updateCalliberationController,
  updateStatusController,
} from "../controller/toolsController.js";

const router = express.Router();

// done
router.get("/getTools", getToolsController);
router.get("/tools-list/:page", toolListController);
router.get("/count", toolCountController);
router.get("/getTools/:serial", getToolsByAssetID);
router.get("/getNonAllocatedTools/:page", get_All_Non_Allocated_Tools);
router.get("/getAllocatedTools/:page", get_All_Allocated_Tools);
router.get("/getToolByName", get_Tools_By_Name);
router.get("/getToolByAssetId", get_Tool_By_Asset_Id);

// todo in psql
router.post("/addTools", addToolsController);
router.get("/getToolsSerialNo/:name", getToolsSerialController);
router.get("/getToolsAudit", getToolsNameController); 
router.get("/getToolsPhoto/:tid", getToolsPhotoController);
router.get("/allocationHistory", toolsAllocationHistoryController);
router.put("/updateStatus/:serial", updateStatusController);
router.put("/calliberated/:serial", updateCalliberationController);
router.put("/allocation", toolAllocateController);
router.post("/handover", toolHandoverController);
router.put("/bulkAudit", bulkAuditController);

export default router;
