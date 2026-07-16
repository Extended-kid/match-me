import ConnectionList from "../components/connection-components/ConnectionList";
import IncomingRequestsList from "../components/connection-components/IncomingRequestsList";
import SentRequestsList from "../components/connection-components/SentRequestsList";

function Dashboard() {
    return (
        <section className="dashboard">
            <h3>Friends</h3>
            <div className="friends-caroussel">
                <ConnectionList />
            </div>
            <div className="incoming-requests">
                <IncomingRequestsList />
            </div>
            <div className="sent-requests">
                <SentRequestsList />
            </div>
        </section>
    );
}

export default Dashboard;
