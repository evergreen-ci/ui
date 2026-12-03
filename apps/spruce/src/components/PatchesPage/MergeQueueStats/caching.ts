import { FieldMergeFunction } from "@apollo/client";
import { MergeQueueStatsQuery } from "gql/generated/types";

type MergeQueueDailyStats =
  MergeQueueStatsQuery["project"]["mergeQueueDailyStats"];

// Each app server caches merge queue stats separately, so polls can return
// older stats than the ones already shown. Keep whichever was computed last.
export const mergeMergeQueueDailyStats: FieldMergeFunction<
  MergeQueueDailyStats
> = (existing, incoming, { mergeObjects, readField }) => {
  if (!existing) {
    return incoming;
  }
  const existingComputedAt = readField<string>("computedAt", existing);
  const incomingComputedAt = readField<string>("computedAt", incoming);
  if (
    existingComputedAt &&
    incomingComputedAt &&
    new Date(incomingComputedAt) < new Date(existingComputedAt)
  ) {
    return existing;
  }
  return mergeObjects(existing, incoming);
};
