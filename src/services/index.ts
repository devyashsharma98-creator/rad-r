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
    getRewardById,
    getRewardsByCategory,
    getAffordableRewards,
    getPopularRewards,
    invalidateRewardsCache,
} from "./rewardsService";

// IoT Simulation
export { iotService, type DeviceStatus, type DeviceState } from "./iotService";
