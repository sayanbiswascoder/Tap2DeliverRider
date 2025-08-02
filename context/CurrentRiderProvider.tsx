/* eslint-disable react-hooks/exhaustive-deps */
import { getApp } from "@react-native-firebase/app";
import { FirebaseAuthTypes, getAuth, onAuthStateChanged } from "@react-native-firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";

type Rider = FirebaseAuthTypes.User | null | undefined;

const CurrentRiderContext = createContext<{ rider: Rider }>({
    rider: undefined,
});

export const CurrentRiderProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [rider, setRider] = useState<Rider>(null);
  const auth = getAuth(getApp());
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (rider) => {
      setRider(rider);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);
  return (
    <CurrentRiderContext.Provider value={{ rider }}>
      {children}
    </CurrentRiderContext.Provider>
  );
};

export const useCurrentRider = () => {
  return useContext(CurrentRiderContext);
};
