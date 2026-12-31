import { createContext, useContext } from 'react';

export const ConfirmContext = createContext(null);

/** `await confirm({ message, confirmLabel })`: whether you said yes. */
export const useConfirm = () => useContext(ConfirmContext);
