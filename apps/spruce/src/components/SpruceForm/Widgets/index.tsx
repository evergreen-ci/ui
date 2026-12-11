import { ChipInput } from "./ChipInput";
import { DateTimePicker, TimePicker } from "./DateTimePicker";
import { DayPickerWidget } from "./DayPicker";
import {
  LeafyGreenCheckBox,
  LeafyGreenCombobox,
  LeafyGreenCopyable,
  LeafyGreenDatePicker,
  LeafyGreenSelect,
  LeafyGreenTextArea,
  LeafyGreenTextInput,
  LeafyGreenToggle,
} from "./LeafyGreenWidgets";
import { MultiSelect } from "./MultiSelect";
import { RadioBoxWidget, RadioWidget } from "./Radio";
import { SegmentedControlWidget } from "./SegmentedControl";

const widgets = {
  CheckboxWidget: LeafyGreenCheckBox,
  ChipInputWidget: ChipInput,
  ComboboxWidget: LeafyGreenCombobox,
  CopyableWidget: LeafyGreenCopyable,
  DateWidget: LeafyGreenDatePicker,
  DateTimeWidget: DateTimePicker,
  DayPickerWidget,
  MultiSelectWidget: MultiSelect,
  RadioWidget,
  RadioBoxWidget,
  SegmentedControlWidget,
  SelectWidget: LeafyGreenSelect,
  TimeWidget: TimePicker,
  TextWidget: LeafyGreenTextInput,
  TextareaWidget: LeafyGreenTextArea,
  ToggleWidget: LeafyGreenToggle,
};

export default widgets;
