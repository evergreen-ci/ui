import { SerializedStyles } from "@emotion/react";
import {
  ArrayFieldItemTemplateProps,
  ArrayFieldTemplateProps,
  getUiOptions,
} from "@rjsf/utils";
import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import {
  Disclosure,
  DisclosureHeader,
  DisclosurePanel,
  DisclosureTrigger,
} from "@via-ds/components/disclosure";
import { Body } from "@via-ds/components/typography";
import ArrowDown from "@via-ds/icons/ArrowDown";
import ArrowUp from "@via-ds/icons/ArrowUp";
import Trash from "@via-ds/icons/Trash";
import { cx } from "@evg-ui/lib/utils/css";
import { PlusButton } from "components/Buttons";
import ElementWrapper from "../../ElementWrapper";
import { emotionCssToClassName } from "../../utils";
import styles from "./index.module.css";

export const ArrayFieldItemTemplate: React.FC<ArrayFieldItemTemplateProps> = ({
  buttonsProps,
  children,
  disabled,
  index,
  itemKey,
  parentUiSchema = {},
  readonly,
  schema,
  uiSchema = {},
}) => {
  const {
    hasMoveDown,
    hasMoveUp,
    hasRemove,
    onMoveDownItem,
    onMoveUpItem,
    onRemoveItem,
  } = buttonsProps;
  const arrayItemCss = parentUiSchema["ui:arrayItemCSS"] as SerializedStyles;
  const arrayItemClassName = parentUiSchema["ui:arrayItemClassName"];
  const border = parentUiSchema["ui:border"] ?? false;
  const topAlignDelete = parentUiSchema["ui:topAlignDelete"] ?? false;
  const useExpandableCard = parentUiSchema["ui:useExpandableCard"] ?? false;
  const itemUiSchema =
    typeof parentUiSchema.items === "function"
      ? {}
      : (parentUiSchema.items ?? {});
  const { title: itemTitle } = getUiOptions(uiSchema);
  const { title: parentItemTitle } = getUiOptions(itemUiSchema);
  const title = itemTitle ?? parentItemTitle ?? schema.title ?? "";
  const isDisabled = disabled || readonly;
  const deleteButton = (
    <Button
      aria-label="Delete item"
      data-testid="delete-item-button"
      isDisabled={isDisabled}
      onPress={() => onRemoveItem()}
    >
      <Trash />
    </Button>
  );
  return useExpandableCard ? (
    <Card className={styles.expandableCard} data-testid="expandable-card">
      <Disclosure defaultExpanded={!isDisabled}>
        <DisclosureHeader className={styles.expandableCardHeader}>
          <DisclosureTrigger
            aria-label={title ? undefined : "Item"}
            className={styles.expandableCardTrigger}
          >
            <span
              className={styles.expandableCardTitle}
              data-testid="expandable-card-title"
            >
              {title}
            </span>
          </DisclosureTrigger>
          {hasRemove && !readonly && deleteButton}
        </DisclosureHeader>
        <DisclosurePanel>{children}</DisclosurePanel>
      </Disclosure>
    </Card>
  ) : (
    <div
      key={itemKey}
      className={cx(
        styles.arrayItemRow,
        border && index === 0 && styles.firstBordered,
        border && styles.bordered,
        emotionCssToClassName(arrayItemCss),
        arrayItemClassName,
      )}
    >
      {(hasMoveUp || hasMoveDown) && !readonly && (
        <div
          className={cx(
            styles.orderControls,
            topAlignDelete && styles.topAligned,
          )}
        >
          {hasMoveUp && (
            <Button
              aria-label="Move item up"
              data-testid="array-up-button"
              isDisabled={isDisabled}
              onPress={() => onMoveUpItem()}
            >
              <ArrowUp />
            </Button>
          )}
          {hasMoveDown && (
            <Button
              aria-label="Move item down"
              data-testid="array-down-button"
              isDisabled={isDisabled}
              onPress={() => onMoveDownItem()}
            >
              <ArrowDown />
            </Button>
          )}
        </div>
      )}
      {children}
      {hasRemove && !useExpandableCard && !readonly && (
        <ElementWrapper
          className={cx(
            styles.deleteButtonWrapper,
            topAlignDelete && styles.topAligned,
          )}
        >
          {deleteButton}
        </ElementWrapper>
      )}
    </div>
  );
};

export const ArrayFieldTemplate: React.FC<ArrayFieldTemplateProps> = ({
  canAdd,
  disabled,
  fieldPathId,
  items,
  onAddClick,
  readonly,
  registry,
  required,
  schema,
  title,
  uiSchema = {},
}) => {
  const { DescriptionFieldTemplate, TitleFieldTemplate } = registry.templates;
  const id = fieldPathId.$id;
  const description = uiSchema["ui:description"] || schema.description;
  const descriptionNode = uiSchema["ui:descriptionNode"];
  const fullWidth = !!uiSchema["ui:fullWidth"];
  const placeholder = uiSchema["ui:placeholder"];
  const { label: showLabel = true } = getUiOptions(uiSchema);
  const useExpandableCard = uiSchema["ui:useExpandableCard"] ?? false;
  const isDisabled = disabled || readonly;

  const addButtonSize = uiSchema["ui:addButtonSize"] || "small";
  const addButtonText = uiSchema["ui:addButtonText"] || "Add";
  const secondaryButton = uiSchema["ui:secondaryButton"];
  const arraydataTestId = uiSchema["ui:data-testid"];

  const arrayCss = uiSchema["ui:arrayCSS"];
  // Override RJSF's default array behavior; add new elements to beginning of array unless otherwise specified.
  const addToEnd = uiSchema["ui:addToEnd"] ?? false;
  const handleAddClick = (event?: React.MouseEvent) => {
    const addIndex = items.length && !addToEnd ? 0 : undefined;
    // RJSF's type omits the optional insertion index supported by the callback.
    // @ts-expect-error RJSF accepts an optional index at runtime.
    onAddClick(event, addIndex);
  };

  const addButton = (
    <PlusButton
      data-testid="add-button"
      disabled={isDisabled}
      onClick={handleAddClick}
      size={addButtonSize}
    >
      {addButtonText}
    </PlusButton>
  );

  const hasAddButton = !readonly && canAdd;
  const buttonAtBeginning = !addToEnd && hasAddButton;
  const buttonAtEnd = addToEnd && hasAddButton;

  const content = (
    <>
      {showLabel && (
        <TitleFieldTemplate
          id={`${id}__title`}
          registry={registry}
          required={required}
          schema={schema}
          title={title}
          uiSchema={uiSchema}
        />
      )}
      {descriptionNode ||
        (description && (
          <DescriptionFieldTemplate
            description={description}
            id={`${id}__description`}
            registry={registry}
            schema={schema}
            uiSchema={uiSchema}
          />
        ))}
      {buttonAtBeginning && (
        <ElementWrapper className={styles.addButtonContainer}>
          {addButton}
          {secondaryButton}
        </ElementWrapper>
      )}
      <div
        className={cx(
          styles.arrayContainer,
          (fullWidth || useExpandableCard) && styles.fullWidth,
          !!items?.length && styles.hasChildren,
          emotionCssToClassName(arrayCss),
        )}
        data-testid={arraydataTestId}
        id={id}
      >
        {items.length === 0 && placeholder && (
          <Body className={styles.placeholder}>{placeholder}</Body>
        )}
        {items.map((p) => p)}
        {buttonAtEnd && (
          <ElementWrapper className={styles.addButtonContainer}>
            {addButton}
            {secondaryButton}
          </ElementWrapper>
        )}
      </div>
    </>
  );

  const elementWrapperCSS = uiSchema["ui:elementWrapperCSS"];
  const elementWrapperClassName = uiSchema["ui:elementWrapperClassName"];
  return elementWrapperCSS || elementWrapperClassName ? (
    <div
      className={cx(
        emotionCssToClassName(elementWrapperCSS),
        elementWrapperClassName,
      )}
    >
      {content}
    </div>
  ) : (
    content
  );
};
