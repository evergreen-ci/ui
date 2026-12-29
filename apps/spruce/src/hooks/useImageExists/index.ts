import { skipToken, useQuery } from "@apollo/client/react";
import { ImagesQuery, ImagesQueryVariables } from "gql/generated/types";
import { IMAGES } from "gql/queries";

/**
 * `useImageExists` checks whether an image is present in Evergreen's list of images.
 * A distro can reference an image that has not been built yet (e.g. when it is managed by IaC),
 * so callers should use this before linking to image pages.
 * @param imageId - the image ID to look up
 * @returns an object containing whether the image exists (boolean) and loading state (boolean)
 */
export const useImageExists = (imageId: string) => {
  const { data, loading } = useQuery<ImagesQuery, ImagesQueryVariables>(
    IMAGES,
    imageId ? {} : skipToken,
  );

  return { imageExists: !!data?.images?.includes(imageId), loading };
};
