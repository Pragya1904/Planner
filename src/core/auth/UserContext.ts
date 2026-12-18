import { createContext, useContext } from 'react';
import type { User } from './AuthService';

export const UserContext = createContext<User>({ id: '', name: 'there' });

export const useUser = () => useContext(UserContext);
