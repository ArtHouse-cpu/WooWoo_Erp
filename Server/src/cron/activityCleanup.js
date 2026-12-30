import cron from "node-cron";
import ErpActivity from "../models/erpActivity.model.js"


export const startActivityCleanup = () => {
  // Execute every day at 2:00 AM
 cron.schedule("40 11 * * *", async () => {
    try {
      console.log("Starting activity cleanup...");

      // Calculate date 30 days ago
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 30);

      // Delete activities older than 30 days
      const result = await ErpActivity.deleteMany({
        createdAt: { $lt: cutoffDate }
      });

      console.log(
        `Activity cleanup completed. Deleted ${result.deletedCount} records.`
      );
    } catch (error) {
      console.error("Activity cleanup failed:", error);
    }
  });

  console.log("Activity cleanup cron job initialized.");
};