/**
 * Services Index
 * Central export for all data services
 */

// Station management
export {
    type Station,
    getAllStations,
    getStationById,
    updateStationInCache,
    filterStationsByStatus,
    getAvailableCount,
    findAvailableSlot,
    invalidateStationCache,
} from "./stationService";

// Session management
export {
    type Session,
    startSession,
    endSession,
    getSessionById,
    getActiveSessions,
    getActiveSessionCount,
    subscribeToSessions,
    calculateBill,
    getDurationMinutes,
} from "./sessionService";

// Rewards management
export {
    type Reward,
    getAllRewards,
    getAllRewardsForAdmin,
    getRewardById,
    getRewardsByCategory,
    getAffordableRewards,
    getPopularRewards,
    invalidateRewardsCache,
    saveReward,
    deleteReward,
    toggleRewardStatus,
} from "./rewardsService";

// Profile management
export {
    type Profile,
    getAllProfiles,
    getProfileByUserId,
    updateProfile,
    adjustCoins,
    getAdminUsers,
    type AdminUser,
} from "./profileService";

// Redemption management
export {
    type Redemption,
    type RedemptionWithInfo,
    getPendingRedemptions,
    updateRedemptionStatus,
    getAllRedemptions,
} from "./redemptionService";

// Billing management
export {
    type Bill,
    type BillWithInfo,
    getPendingBills,
    getTodayRevenue,
    markBillAsPaid,
    getPaidBillsToday,
    getPendingBillsWithInfo,
} from "./billingService";

// IoT Simulation
export { iotService, type DeviceStatus, type DeviceState } from "./iotService";
