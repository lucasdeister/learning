'use client'

import Conteudo from "./Conteudo/Conteudo";
import Background from "../Background/Background";
import Logo from "./Logo/Logo";

function Apresentacao() {
    return (
        <div className="flex flex-col items-center w-full bg-[#FDFBFD]">
            <Background>
                <Logo />
            </Background>

            <div className="w-full max-w-10/12">
                <Conteudo />
            </div>
        </div>
    );
}

export default Apresentacao;