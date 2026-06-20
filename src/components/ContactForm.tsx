import React from 'react';
import { useForm, useWatch, Control, SubmitHandler, SubmitErrorHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { X, User, Mail, FolderOpen, AlertCircle } from 'lucide-react';
import { useCustomApp } from '../context/CustomAppContext';
import { Folder } from '../types';

// ─── 1. Zod Schema Definition ──────────────────────────────────────────
export const contactSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Name must be at least 2 characters long' })
    .max(50, { message: 'Name cannot exceed 50 characters' }),
  email: z
    .string()
    .email({ message: 'Please enter a valid email address' }),
  folderId: z
    .string()
    .min(1, { message: 'Please select a folder category' }),
});

export type ContactFormInput = z.infer<typeof contactSchema>;

// ─── 2. Live Preview Component (useWatch) ────────────────────────────────
interface LivePreviewProps {
  control: Control<ContactFormInput>;
}

function LivePreview({ control }: LivePreviewProps) {
  // useWatch isolates renders to ONLY this preview component
  const name = useWatch({ control, name: 'name', defaultValue: '' });
  const email = useWatch({ control, name: 'email', defaultValue: '' });

  const getInitials = (fullName: string) => {
    if (!fullName.trim()) return '?';
    return fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-bg-primary/50 border border-border-subtle/60 rounded-xl p-4 flex items-center gap-3 select-none">
      <div className="w-10 h-10 rounded-full bg-success-emerald/10 border border-success-emerald/20 flex items-center justify-center text-success-emerald font-heading font-extrabold text-xs shrink-0 transition-transform hover:scale-105 duration-200">
        {getInitials(name)}
      </div>
      <div className="min-w-0">
        <h4 className="text-xs font-heading font-extrabold text-text-primary truncate">
          {name.trim() || 'John Doe'}
        </h4>
        <p className="text-[10px] text-text-muted truncate">
          {email.trim() || 'john.doe@example.com'}
        </p>
      </div>
    </div>
  );
}

// ─── 3. Main Form Component ──────────────────────────────────────────────
interface ContactFormProps {
  folders: Folder[];
  onSave: (contact: { name: string; email: string; folderId: string; avatarInitial: string }) => void;
  onClose: () => void;
}

export default function ContactForm({ folders, onSave, onClose }: ContactFormProps) {
  const { t } = useCustomApp();

  // Initialize React Hook Form
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      folderId: folders[0]?.id || 'family',
    },
  });

  // Valid submit handler
  const onValidSubmit: SubmitHandler<ContactFormInput> = async (data) => {
    try {
      const avatarInitial = data.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

      onSave({
        name: data.name.trim(),
        email: data.email.trim(),
        folderId: data.folderId,
        avatarInitial,
      });

      toast.success('Contact added successfully!');
      reset();
      onClose();
    } catch (err) {
      toast.error('Failed to add contact');
    }
  };

  // Error submit handler (Validation errors)
  const onInvalidSubmit: SubmitErrorHandler<ContactFormInput> = (fieldErrors) => {
    const invalidFields = Object.keys(fieldErrors)
      .map((key) => {
        const error = fieldErrors[key as keyof ContactFormInput];
        return error ? `${key.toUpperCase()}: ${error.message}` : null;
      })
      .filter(Boolean);

    toast.error(`Failed to add contact. Errors:\n${invalidFields.join('\n')}`);
  };

  return (
    <div className="space-y-4">
      {/* Isolated Re-Render Live Preview */}
      <LivePreview control={control} />

      <form onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)} className="space-y-4">
        {/* Name Field */}
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <div className="space-y-1.5">
              <label className="block text-[10px] font-heading font-bold uppercase text-text-muted tracking-wide">
                {t('contacts.contactName')}
              </label>
              <div className="relative">
                <input
                  {...field}
                  type="text"
                  placeholder={t('contacts.addContactNamePlaceholder')}
                  className={`w-full bg-bg-primary border ${
                    errors.name ? 'border-destructive-red focus:border-destructive-red' : 'border-border-subtle focus:border-success-emerald'
                  } rounded-lg py-2.5 px-3 text-xs text-text-primary outline-none transition-all`}
                />
              </div>
              {errors.name && (
                <p className="text-[10px] text-destructive-red font-semibold flex items-center gap-1 animate-pulse">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.name.message}
                </p>
              )}
            </div>
          )}
        />

        {/* Email Field */}
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <div className="space-y-1.5">
              <label className="block text-[10px] font-heading font-bold uppercase text-text-muted tracking-wide">
                {t('contacts.emailAddress')}
              </label>
              <div className="relative">
                <input
                  {...field}
                  type="text"
                  placeholder={t('contacts.addContactEmailPlaceholder')}
                  className={`w-full bg-bg-primary border ${
                    errors.email ? 'border-destructive-red focus:border-destructive-red' : 'border-border-subtle focus:border-success-emerald'
                  } rounded-lg py-2.5 px-3 text-xs text-text-primary outline-none transition-all`}
                />
              </div>
              {errors.email && (
                <p className="text-[10px] text-destructive-red font-semibold flex items-center gap-1 animate-pulse">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.email.message}
                </p>
              )}
            </div>
          )}
        />

        {/* Folder Select Dropdown */}
        <Controller
          name="folderId"
          control={control}
          render={({ field }) => (
            <div className="space-y-1.5">
              <label className="block text-[10px] font-heading font-bold uppercase text-text-muted tracking-wide">
                {t('contacts.categoryFolder')}
              </label>
              <select
                {...field}
                className="w-full bg-bg-primary border border-border-subtle rounded-lg py-2 px-3 text-xs text-text-primary focus:border-success-emerald outline-none transition-all cursor-pointer"
              >
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
              {errors.folderId && (
                <p className="text-[10px] text-destructive-red font-semibold flex items-center gap-1 animate-pulse">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.folderId.message}
                </p>
              )}
            </div>
          )}
        />

        {/* Form Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 bg-bg-card border border-border-subtle text-text-primary hover:bg-bg-primary rounded-lg text-xs font-heading font-bold transition-colors cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            id="btn-confirm-add-contact"
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-2 bg-success-emerald text-bg-primary hover:bg-success-emerald-light rounded-lg text-xs font-heading font-bold transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
          >
            {t('contacts.addContactSubmit')}
          </button>
        </div>
      </form>
    </div>
  );
}
