import React, { useMemo } from 'react';
import { XMarkIcon } from './icons/Icons';

interface PasswordResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  userName: string;
  newPassword: string;
  confirmPassword: string;
  onPasswordChange: (password: string) => void;
  onConfirmPasswordChange: (password: string) => void;
}

interface PasswordValidation {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

const PasswordResetModal: React.FC<PasswordResetModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  userName,
  newPassword,
  confirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
}) => {
  // Validation du mot de passe
  const passwordValidation = useMemo(
    (): PasswordValidation => ({
      minLength: newPassword.length >= 12,
      hasUppercase: /[A-Z]/.test(newPassword),
      hasLowercase: /[a-z]/.test(newPassword),
      hasNumber: /[0-9]/.test(newPassword),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/.test(newPassword),
    }),
    [newPassword]
  );

  const isPasswordValid = Object.values(passwordValidation).every(Boolean);
  const passwordsMatch =
    newPassword === confirmPassword && newPassword.length > 0;
  const canSubmit = isPasswordValid && passwordsMatch;

  // Calcul de la force du mot de passe
  const passwordStrength = useMemo(() => {
    const validCount = Object.values(passwordValidation).filter(Boolean).length;
    if (validCount <= 1)
      return { level: 'Très faible', color: 'bg-red-500', width: '20%' };
    if (validCount === 2)
      return { level: 'Faible', color: 'bg-orange-500', width: '40%' };
    if (validCount === 3)
      return { level: 'Moyen', color: 'bg-yellow-500', width: '60%' };
    if (validCount === 4)
      return { level: 'Fort', color: 'bg-lime-500', width: '80%' };
    return { level: 'Très fort', color: 'bg-green-500', width: '100%' };
  }, [passwordValidation]);

  if (!isOpen) return null;

  const ValidationItem = ({
    valid,
    text,
  }: {
    valid: boolean;
    text: string;
  }) => (
    <li
      className={`flex items-center gap-2 text-xs ${valid ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}
    >
      {valid ? (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
      )}
      {text}
    </li>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Réinitialiser le mot de passe
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            aria-label="Fermer"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Utilisateur :{' '}
          <strong className="text-gray-900 dark:text-white">{userName}</strong>
        </p>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="newPassword"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Nouveau mot de passe
            </label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={e => onPasswordChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-lime-500"
              placeholder="Minimum 12 caractères"
              aria-describedby="password-requirements"
            />

            {/* Indicateur de force */}
            {newPassword.length > 0 && (
              <div className="mt-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Force:
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      passwordStrength.level === 'Très fort' ||
                      passwordStrength.level === 'Fort'
                        ? 'text-green-600 dark:text-green-400'
                        : passwordStrength.level === 'Moyen'
                          ? 'text-yellow-600 dark:text-yellow-400'
                          : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {passwordStrength.level}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                    style={{ width: passwordStrength.width }}
                  />
                </div>
              </div>
            )}

            {/* Exigences du mot de passe */}
            <ul id="password-requirements" className="mt-3 space-y-1">
              <ValidationItem
                valid={passwordValidation.minLength}
                text="Au moins 12 caractères"
              />
              <ValidationItem
                valid={passwordValidation.hasUppercase}
                text="Une lettre majuscule"
              />
              <ValidationItem
                valid={passwordValidation.hasLowercase}
                text="Une lettre minuscule"
              />
              <ValidationItem
                valid={passwordValidation.hasNumber}
                text="Un chiffre"
              />
              <ValidationItem
                valid={passwordValidation.hasSpecial}
                text="Un caractère spécial (!@#$%...)"
              />
            </ul>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Confirmer le mot de passe
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={e => onConfirmPasswordChange(e.target.value)}
              className={`w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-lime-500 ${
                confirmPassword.length > 0 && !passwordsMatch
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="Répéter le mot de passe"
            />
            {confirmPassword.length > 0 && !passwordsMatch && (
              <p className="mt-1 text-xs text-red-500">
                Les mots de passe ne correspondent pas
              </p>
            )}
            {passwordsMatch && confirmPassword.length > 0 && (
              <p className="mt-1 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                <svg
                  className="w-3.5 h-3.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Les mots de passe correspondent
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={!canSubmit}
            className={`flex-1 px-4 py-2 rounded-md text-white transition-colors ${
              canSubmit
                ? 'bg-orange-600 hover:bg-orange-700'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            Réinitialiser
          </button>
        </div>
      </div>
    </div>
  );
};

export default PasswordResetModal;
