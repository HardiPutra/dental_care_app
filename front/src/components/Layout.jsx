import { useState } from "react";
import Sidebar from "./Sidebar";

function Layout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar open={open} setOpen={setOpen} />

      {/* overlay mobile */}
      {open && <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setOpen(false)} />}

      <div className="flex-1">
        {/* navbar mobile */}
        <div className="md:hidden p-4 bg-white shadow flex items-center gap-3">
          <button onClick={() => setOpen(true)}>☰</button>
          <h2>RS Dental Care</h2>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}

export default Layout;
