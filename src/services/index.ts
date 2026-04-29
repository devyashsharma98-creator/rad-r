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
    updateStation,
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
    createProfile,
    getAdminUsers,
    getOrCreateProfile,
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

// Roles and access
export { getUserRoles, isAdmin, isStaffOrAdmin } from "./roleService";

// Bookings
export {
    createBooking,
    listUpcomingBookings,
    subscribeToBookings,
    type UpcomingBooking,
} from "./bookingService";

// Coin purchases
export {
    approveCoinPurchase,
    createCoinPurchase,
    listPendingCoinPurchases,
    subscribeToCoinPurchases,
    type PendingCoinPurchase,
} from "./coinPurchaseService";

// Public launch flows
export {
    createSurveyResponse,
    createPreRegistration,
    findPreRegistrationByEmail,
    findPreRegistrationByReferralCode,
    getLaunchSettings,
    getPreRegistrationCount,
    listActivePreLaunchChallenges,
    listTopReferrers,
    listUserChallenges,
    recordSocialShare,
    subscribeToEventList,
    upsertUserChallenge,
} from "./publicLaunchService";

// Public feedback
export {
    submitHomeReview,
    submitSurveyResponse,
    type SubmitHomeReviewInput,
    type SubmitSurveyResponseInput,
} from "./publicFeedbackService";

// Storage
export {
    getProfileAvatarUrl,
    replaceProfileAvatar,
} from "./storageService";

// Functions
export {
    executeRadroomOps,
} from "./functionsService";
