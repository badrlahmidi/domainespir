/**
 * UI Components - Barrel Export
 *
 * Reusable, accessible UI components for the application.
 * All components follow consistent styling and accessibility patterns.
 */

// Button
export { Button, type ButtonProps } from './Button';

// Input
export { Input, type InputProps } from './Input';

// Select
export { Select, type SelectProps, type SelectOption } from './Select';

// Textarea
export { Textarea, type TextareaProps } from './Textarea';

// Modal
export { Modal, type ModalProps } from './Modal';

// Card
export {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  type CardProps,
  type CardHeaderProps,
  type CardBodyProps,
  type CardFooterProps,
} from './Card';

// Badge
export {
  Badge,
  StatusBadge,
  type BadgeProps,
  type StatusBadgeProps,
} from './Badge';

// Spinner
export {
  Spinner,
  PageSpinner,
  InlineSpinner,
  type SpinnerProps,
  type PageSpinnerProps,
} from './Spinner';

// Alert
export { Alert, AlertTitle, AlertDescription, type AlertProps } from './Alert';

// PageHeader & TableContainer
export { PageHeader, type PageHeaderProps } from './PageHeader';
export { TableContainer, type TableContainerProps } from './TableContainer';
export {
  DataTable,
  type DataTableProps,
  type DataTableColumn,
} from './DataTable';
