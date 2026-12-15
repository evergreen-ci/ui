import { Field } from "@rjsf/utils";
import { InlineDefinition, Text, Tooltip } from "@via-ds/components";
import { Body } from "@via-ds/components/typography";
import {
  Requester,
  requesterToDescription,
  requesterToTitle,
} from "constants/requesters";

const RequesterTypeField: Field<Requester> = ({ formData }) => {
  if (!formData) return null;
  return requesterToDescription[formData] ? (
    <InlineDefinition>
      <Text>{requesterToTitle[formData]}</Text>
      <Tooltip>{requesterToDescription[formData]}</Tooltip>
    </InlineDefinition>
  ) : (
    <Body>{requesterToTitle[formData]}</Body>
  );
};

export default RequesterTypeField;
