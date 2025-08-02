import { Theme } from "@/types/Theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  ReactNode,
  useContext,
  useState
} from "react";
import { Appearance } from "react-native";

interface Props {
  children: ReactNode;
}

const ThemeContext = createContext({
  theme: Theme.Light,
  toggleTheme: (theme: string) => {},
});

export const ThemeProvider = ({ children }: Props) => {
  const [theme, setTheme] = useState(Theme.Light);

  // useEffect(() => {
  //   const loadTheme = async () => {
  //     const savedTheme = await AsyncStorage.getItem("theme");
  //     if (savedTheme) {
  //       if (savedTheme === "system") {
  //         const colorScheme = Appearance.getColorScheme();
  //         setTheme(colorScheme == "light" ? Theme.Light : Theme.Dark);
  //       } else {
  //         setTheme(savedTheme == "light" ? Theme.Light : Theme.Dark);
  //       }
  //     } else {
  //       setTheme(Theme.Light);
  //       AsyncStorage.setItem("theme", Theme.Light);
  //     }
  //   };
  //   loadTheme();
  // }, []);

  const toggleTheme = async (theme: string) => {
    if (theme === "system") {
      const colorScheme = Appearance.getColorScheme();
      setTheme(colorScheme === "light" ? Theme.Light : Theme.Dark);
    } else {
      setTheme(theme === "light" ? Theme.Light : Theme.Dark);
    }
    AsyncStorage.setItem("theme", theme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
