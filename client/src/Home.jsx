import { useEffect, useRef } from "react";
import { Cursor} from "./components/Cursor";
import useWebSocket from "react-use-websocket";
import throttle from "lodash.throttle";

const WS_URL = 'ws://127.0.0.1:8000';
// ms, avoid calling the fn all the time
const THROTTLE = 50;

const renderCursors = users => {
    return Object.keys(users).map(uuid => {
        const user = users[uuid]

        return (
            <Cursor key={uuid} point={[user.state.x, user.state.y]} />
        );
    });
};

const renderUsersList = users => {
    return (
        <ul>
            {Object.keys(users).map(uuid => {
                return <li key={uuid}>
                    {JSON.stringify(users[uuid])}
                </li>
            })}
        </ul>
    )
}

export function Home({ username }) {
   const { sendJsonMessage, lastJsonMessage } = useWebSocket.default(WS_URL, {
        queryParams: { username }
    });

    const sendJsonMessageThrottled = useRef(throttle(sendJsonMessage, THROTTLE));

    useEffect(() => {
        // ask the server to send everyone's state the second we load the component
        sendJsonMessage({
            x: 0,
            y:0
        });
        window.addEventListener("mousemove", e => {
            sendJsonMessageThrottled.current({ 
                x: e.clientX,
                y: e.clientY
            });
        });
    }, []);

    if (lastJsonMessage) {
        return <>
            {renderCursors(lastJsonMessage)}
            {renderUsersList(lastJsonMessage)}
        </>
    }

    return <h1>Hello, {username}</h1>
}