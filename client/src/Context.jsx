import React, { createContext, useCallback, useMemo, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import Data from './Data';

const Context = createContext();

const COOKIE_KEY = 'authenticatedUser';

// js-cookie v3 stores plain strings, so (de)serialize the user object ourselves.
function readStoredUser() {
  const raw = Cookies.get(COOKIE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    Cookies.remove(COOKIE_KEY);
    return null;
  }
}

function persistUser(user) {
  Cookies.set(COOKIE_KEY, JSON.stringify(user), {
    expires: 1,
    // `secure` would prevent the cookie from being stored over plain http in
    // local development, so only require it when the page is served over https.
    secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
    sameSite: 'Strict',
  });
}

export function Provider({ children }) {
  const dataRef = useRef(null);
  if (dataRef.current === null) {
    dataRef.current = new Data();
  }
  const data = dataRef.current;

  const [authenticatedUser, setAuthenticatedUser] = useState(readStoredUser);

  const signIn = useCallback(async (emailAddress, password) => {
    const result = await data.loginUser(emailAddress, password);

    if (result?.user?.id && result?.token) {
      const user = { ...result.user, token: result.token };
      setAuthenticatedUser(user);
      persistUser(user);
      return user;
    }

    // Backend error message object (e.g. invalid credentials).
    return result;
  }, [data]);

  const updateAuthenticatedUser = useCallback((updatedUser) => {
    setAuthenticatedUser((current) => {
      const user = { ...updatedUser, token: current?.token || null };
      persistUser(user);
      return user;
    });
  }, []);

  const signOut = useCallback(() => {
    setAuthenticatedUser(null);
    Cookies.remove(COOKIE_KEY);
  }, []);

  const value = useMemo(() => ({
    authenticatedUser,
    data,
    actions: { signIn, signOut, updateAuthenticatedUser },
  }), [authenticatedUser, data, signIn, signOut, updateAuthenticatedUser]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const Consumer = Context.Consumer;

/**
 * Higher-order component that injects the context as a `context` prop.
 * @param {React.ComponentType} Component
 */
export function withContext(Component) {
  return function ContextComponent(props) {
    return (
      <Context.Consumer>
        {(context) => <Component {...props} context={context} />}
      </Context.Consumer>
    );
  };
}

const contextObjects = { withContext, Context };
export default contextObjects;
