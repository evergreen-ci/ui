import { Field } from "@rjsf/utils";
import { InlineDefinition } from "@via-ds/components/inline-definition";
import { Tooltip } from "@via-ds/components/tooltip";
import { Body, Text } from "@via-ds/components/typography";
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
