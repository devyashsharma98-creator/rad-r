/**
 * useStations Hook
 * React Query hook for station management with optimistic updates
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getAllStations,
    updateStationInCache,
    invalidateStationCache,
    type Station,
} from "@/services";

const STATIONS_QUERY_KEY = ["stations"];

/**
 * Fetch and subscribe to stations
 */
export function useStations() {
    return useQuery({
        queryKey: STATIONS_QUERY_KEY,
        queryFn: () => getAllStations(),
        staleTime: 30000, // 30 seconds
        refetchOnWindowFocus: true,
        refetchInterval: 60000, // Refetch every minute
    });
}

/**
 * Get a single station
 */
export function useStation(id: string) {
    const { data: stations } = useStations();
    return stations?.find((s) => s.id === id);
}

/**
 * Update station status with optimistic update
 */
export function useUpdateStation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            updates,
        }: {
            id: string;
            updates: Partial<Station>;
        }) => {
            // Update cache immediately
            updateStationInCache(id, updates);

            // Here you would call your Supabase update
            // For now, we just return the updates
            return { id, ...updates };
        },

        // Optimistic update
        onMutate: async ({ id, updates }) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: STATIONS_QUERY_KEY });

            // Snapshot current value
            const previousStations = queryClient.getQueryData<Station[]>(STATIONS_QUERY_KEY);

            // Optimistically update
            queryClient.setQueryData<Station[]>(STATIONS_QUERY_KEY, (old) =>
                old?.map((s) => (s.id === id ? { ...s, ...updates } : s))
            );

            return { previousStations };
        },

        // Rollback on error
        onError: (_err, _vars, context) => {
            if (context?.previousStations) {
                queryClient.setQueryData(STATIONS_QUERY_KEY, context.previousStations);
            }
        },

        // Refetch after success
        onSettled: () => {
            invalidateStationCache();
            queryClient.invalidateQueries({ queryKey: STATIONS_QUERY_KEY });
        },
    });
}

/**
 * Invalidate stations cache
 */
export function useInvalidateStations() {
    const queryClient = useQueryClient();

    return () => {
        invalidateStationCache();
        queryClient.invalidateQueries({ queryKey: STATIONS_QUERY_KEY });
    };
}
