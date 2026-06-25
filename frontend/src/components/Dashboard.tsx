import InterestsForm from "./InterestsForm";
import { SyntheticEvent, useState } from "react";

function Dashboard() {
    return (
        <section className="dashboard">
            <h2>Dashboard</h2>
            <p>Your profile is complete. Recommendations will appear here.</p>
            <InterestsForm />
        </section>
    );
}

export default Dashboard;
