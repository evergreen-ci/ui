import { gql } from "@apollo/client";

export const EDIT_ANNOTATION_NOTE = gql`
  mutation EditAnnotationNote($opts: EditAnnotationNoteInput!) {
    editAnnotationNote(opts: $opts)
  }
`;
