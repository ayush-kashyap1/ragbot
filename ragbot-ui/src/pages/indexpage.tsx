import {useEffect} from "react";
import {useNavigate} from "react-router-dom";
import {useAppContext} from "../contexts/app/AppContext.tsx";

function Indexpage(){
    const navigate = useNavigate();
    const {state} = useAppContext()

    useEffect(() => {
        const timer = setTimeout(() => {
            if (state.isAuthenticated) {
                navigate('/chat')
            } else {
                navigate('/login')
            }
        }, 500);
        return () => clearTimeout(timer);
    }, []);

    return(
        <>
        </>
    )
}

export default Indexpage;