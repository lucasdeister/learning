'use client'

import Nav from "../Nav/Nav";
import Image from "next/image";

const Header = () => {

    const larguraLogo = 3509;
    const alturaLogo = 2481;

    return (
        <header className={`w-full bg-slate-100 shadow-md z-50`}>
            <div className="flex">
                <div className="container_img">
                    <Image
                        className="h-auto w-auto object-contain"
                        src="/img/logo_scalle.png"
                        alt="Logo"
                        width={larguraLogo}
                        height={alturaLogo}
                        priority
                    />
                </div>
                <Nav />
            </div>
        </header>
    );
};

export default Header;


