import SideBar from "./common/SideBar"
import TopBar from "./common/TopBar"
import { Outlet } from "react-router-dom"
import ComicsProvider from "../context/ComicsProvider"

function MainLayout() {
  return (
    <ComicsProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-[#161922]">
        <SideBar />
        <div className="flex flex-1 flex-col">
          <TopBar />
        
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </div>
      </div> 
    </ComicsProvider>
  )
}

export default MainLayout