# Module Modal Component Library

Reusable components for building consistent journey module modals.

## Components

### 1. ModuleModalBase
Base modal shell with consistent layout, header, and error handling.

**Props:**
- `isOpen`: boolean - Modal visibility
- `onClose`: () => void - Close handler
- `title`: string - Modal title
- `subtitle`: string - Modal subtitle
- `icon`: LucideIcon - Icon for header
- `error`: string | null - Error message to display
- `loading`: boolean - Loading state
- `loadingMessage`: string - Loading message
- `children`: ReactNode - Modal content

### 2. AuthGate
Sign-in prompt for unauthenticated users.

**Props:**
- `onSignIn`: () => void - Handler to open auth modal
- `moduleName`: string - Name of the module for personalized message

### 3. InstructionsBanner
Instructions banner with consistent styling.

**Props:**
- `instructions`: string - Instruction text

### 4. NumberedInputCard
Numbered card with textarea input and character counter.

**Props:**
- `number`: number - Card number
- `value`: string - Input value
- `onChange`: (value: string) => void - Change handler
- `label`: string - Input label
- `placeholder`: string - Input placeholder
- `rows`: number - Textarea rows (default: 3)
- `maxLength`: number - Max character length (optional)

### 5. ModuleActionButtons
Standard action buttons (Cancel, Save, AI Analysis).

**Props:**
- `onCancel`: () => void - Cancel handler
- `onSave`: () => void - Save handler
- `onAnalysis`: () => void - AI Analysis handler (optional)
- `hasChanges`: boolean - Enable/disable save button
- `saving`: boolean - Saving state
- `showAnalysis`: boolean - Show AI Analysis button
- `saveLabel`: string - Custom save button label
- `leftButton`: ReactNode - Optional left-side button

### 6. useModuleModal Hook
Custom hook for managing modal state and logic.

**Parameters:**
```typescript
{
  isOpen: boolean;
  loadData: (userId: string) => Promise<T>;
  saveData: (userId: string, data: T) => Promise<void>;
  hasChangesCheck: (current: T, original: T) => boolean;
}
```

**Returns:**
```typescript
{
  user: User | null;
  data: T | null;
  setData: (data: T) => void;
  loading: boolean;
  saving: boolean;
  error: string | null;
  hasChanges: boolean;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  save: () => Promise<boolean>;
  autoSave: () => Promise<void>;
  reload: () => Promise<void>;
}
```

## Example Usage

See `SelfPerceptionModal.tsx` for a complete example of building a module modal with these components.

### Basic Pattern

```typescript
import React from 'react';
import { Sparkles } from 'lucide-react';
import {
  ModuleModalBase,
  AuthGate,
  InstructionsBanner,
  NumberedInputCard,
  ModuleActionButtons,
  useModuleModal
} from './ModuleModal';
import AuthModal from './AuthModal';

interface MyModuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysis?: (data: any) => void;
}

const MyModuleModal: React.FC<MyModuleModalProps> = ({
  isOpen,
  onClose,
  onAnalysis
}) => {
  const {
    user,
    data,
    setData,
    loading,
    saving,
    error,
    hasChanges,
    showAuthModal,
    setShowAuthModal,
    save,
    autoSave
  } = useModuleModal({
    isOpen,
    loadData: MyService.loadData,
    saveData: MyService.saveData,
    hasChangesCheck: (current, original) =>
      JSON.stringify(current) !== JSON.stringify(original)
  });

  const handleClose = async () => {
    await autoSave();
    onClose();
  };

  const handleSave = async () => {
    const success = await save();
    if (success) {
      setTimeout(() => onClose(), 1000);
    }
  };

  return (
    <>
      <ModuleModalBase
        isOpen={isOpen}
        onClose={handleClose}
        title="My Module"
        subtitle="Module description"
        icon={Sparkles}
        error={error}
        loading={loading}
        loadingMessage="Loading your data..."
      >
        {!user ? (
          <AuthGate
            onSignIn={() => setShowAuthModal(true)}
            moduleName="module"
          />
        ) : (
          <>
            <InstructionsBanner instructions="Your instructions here" />

            {/* Your content here */}

            <ModuleActionButtons
              onCancel={handleClose}
              onSave={handleSave}
              onAnalysis={onAnalysis ? () => onAnalysis(data) : undefined}
              hasChanges={hasChanges}
              saving={saving}
              showAnalysis={!!onAnalysis && !!data}
            />
          </>
        )}
      </ModuleModalBase>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => {
          setShowAuthModal(false);
          if (!user) onClose();
        }}
      />
    </>
  );
};

export default MyModuleModal;
```

## Benefits

- **Consistency**: All modals have the same look and feel
- **DRY**: No duplicated code for common functionality
- **Maintainability**: Update once, change everywhere
- **Type Safety**: Full TypeScript support
- **Flexibility**: Composable components for different module needs
