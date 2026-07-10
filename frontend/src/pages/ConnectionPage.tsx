import { useState } from "react";
import ConnectionList from "../components/connection-components/ConnectionList";
import IncomingRequestsList from "../components/connection-components/IncomingRequestsList";
import SentRequestsList from "../components/connection-components/SentRequestsList";

type ConnectionsTab = "friends" | "incoming" | "sent";

function ConnectionsPage() {
    const [activeTab, setActiveTab] = useState<ConnectionsTab>("friends");

    return (
        <section className="connections-page">
            <h2>Friends</h2>

            <nav className="connections-tabs">
                <button
                    type="button"
                    className={
                        activeTab === "friends"
                            ? "connections-tab connections-tab-active"
                            : "connections-tab"
                    }
                    onClick={() => setActiveTab("friends")}
                >
                    Friends
                </button>

                <button
                    type="button"
                    className={
                        activeTab === "incoming"
                            ? "connections-tab connections-tab-active"
                            : "connections-tab"
                    }
                    onClick={() => setActiveTab("incoming")}
                >
                    Incoming requests
                </button>

                <button
                    type="button"
                    className={
                        activeTab === "sent"
                            ? "connections-tab connections-tab-active"
                            : "connections-tab"
                    }
                    onClick={() => setActiveTab("sent")}
                >
                    Sent requests
                </button>
            </nav>

            {activeTab === "friends" && <ConnectionList />}
            {activeTab === "incoming" && <IncomingRequestsList />}
            {activeTab === "sent" && <SentRequestsList />}
        </section>
    );
}

export default ConnectionsPage;
