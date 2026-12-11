import { ChipInput } from "./ChipInput";
import { ComboboxWidget } from "./Combobox";
import { DateTimePicker, TimePicker } from "./DateTimePicker";
import { DayPickerWidget } from "./DayPicker";
import {
  LeafyGreenCheckBox,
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
  ComboboxWidget,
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
