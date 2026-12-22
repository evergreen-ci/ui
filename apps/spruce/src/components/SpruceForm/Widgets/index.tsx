import { ChipInput } from "./ChipInput";
import { ComboboxWidget } from "./Combobox";
import { DateTimePicker, TimePicker } from "./DateTimePicker";
import { DateWidget } from "./DateWidget";
import { DayPickerWidget } from "./DayPicker";
import {
  LeafyGreenCheckBox,
  LeafyGreenCopyable,
  LeafyGreenRadio,
  LeafyGreenRadioBox,
  LeafyGreenSelect,
  LeafyGreenTextArea,
  LeafyGreenTextInput,
  LeafyGreenToggle,
} from "./LeafyGreenWidgets";
import { MultiSelect } from "./MultiSelect";
import { SegmentedControlWidget } from "./SegmentedControl";

const widgets = {
  CheckboxWidget: LeafyGreenCheckBox,
  ChipInputWidget: ChipInput,
  ComboboxWidget,
  CopyableWidget: LeafyGreenCopyable,
  DateWidget,
  DateTimeWidget: DateTimePicker,
  DayPickerWidget,
  MultiSelectWidget: MultiSelect,
  RadioWidget: LeafyGreenRadio,
  RadioBoxWidget: LeafyGreenRadioBox,
  SegmentedControlWidget,
  SelectWidget: LeafyGreenSelect,
  TimeWidget: TimePicker,
  TextWidget: LeafyGreenTextInput,
  TextareaWidget: LeafyGreenTextArea,
  ToggleWidget: LeafyGreenToggle,
};

export default widgets;
