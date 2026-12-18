import { ChipInput } from "./ChipInput";
import { DateTimePicker, TimePicker } from "./DateTimePicker";
import { DateWidget } from "./DateWidget";
import { DayPickerWidget } from "./DayPicker";
import {
  LeafyGreenCheckBox,
  LeafyGreenCombobox,
  LeafyGreenCopyable,
  LeafyGreenRadio,
  LeafyGreenRadioBox,
  LeafyGreenSelect,
  LeafyGreenTextArea,
  LeafyGreenTextInput,
  LeafyGreenToggle,
  NumberWidget,
  PasswordWidget,
} from "./LeafyGreenWidgets";
import { MultiSelect } from "./MultiSelect";
import { SegmentedControlWidget } from "./SegmentedControl";

const widgets = {
  CheckboxWidget: LeafyGreenCheckBox,
  ChipInputWidget: ChipInput,
  ComboboxWidget: LeafyGreenCombobox,
  CopyableWidget: LeafyGreenCopyable,
  DateWidget,
  DateTimeWidget: DateTimePicker,
  DayPickerWidget,
  MultiSelectWidget: MultiSelect,
  NumberWidget,
  PasswordWidget,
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
