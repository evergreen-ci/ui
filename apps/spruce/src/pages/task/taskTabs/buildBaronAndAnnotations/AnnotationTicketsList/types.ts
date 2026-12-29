import { Unpacked } from "@evg-ui/lib/types/utils";
import { Annotation } from "gql/generated/types";

type AnnotationTickets = NonNullable<Annotation["issues"]>;
type AnnotationTicket = Unpacked<AnnotationTickets>;

export type { AnnotationTickets, AnnotationTicket };
