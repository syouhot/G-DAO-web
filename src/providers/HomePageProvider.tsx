import { createContext, ReactNode, useContext, useState } from "react";
interface HomePageContextType {
  isShow: boolean;
  setIsShow: (isShow: boolean) => void;
}
const HomePageContext = createContext<HomePageContextType | undefined>(undefined);




export function HomePageProvider({ children }: { children: ReactNode }) {
    const [isShow, setIsShow] = useState(true);
    

    return (
        <HomePageContext.Provider value={{ isShow, setIsShow }}>
            {children}
        </HomePageContext.Provider>
    );
}


export const useHomePageContext = () => useContext(HomePageContext)
