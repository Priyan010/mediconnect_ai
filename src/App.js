import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setInteractions } from "./interactionslice";

function App() {
  const [page, setPage] = useState("dashboard");

  const [doctor, setDoctor] = useState("");
  const [notes, setNotes] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [response, setResponse] = useState(null);

  const dispatch = useDispatch();
  const list = useSelector((state) => state.interaction.list);

  const [summary, setSummary] = useState("");
  const [searchText, setSearchText] = useState("");
  const [searchResult, setSearchResult] = useState([]);
  const [insights, setInsights] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [classification, setClassification] = useState([]);

  const fetchData = useCallback(async () => {
    const res = await fetch("http://127.0.0.1:8000/get-all");
    const data = await res.json();
    dispatch(setInteractions(Array.isArray(data) ? data : []));
  }, [dispatch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const saveManual = async () => {
    if (!doctor.trim() || !notes.trim()) {
      alert("Doctor name and notes required ❗");
      return;
    }

    await fetch(
      `http://127.0.0.1:8000/add-interaction?doctor_name=${doctor}&notes=${notes}`,
      { method: "POST" }
    );

    setDoctor("");
    setNotes("");
    fetchData();
  };

  const handleChat = async () => {
    if (!chatInput.trim()) {
      alert("Enter interaction ❗");
      return;
    }

    const res = await fetch(
      `http://127.0.0.1:8000/chat?input_text=${chatInput}`,
      { method: "POST" }
    );

    const data = await res.json();

    setResponse(data);
    setDoctor(data.doctor_name || "");
    setNotes(data.notes || "");

    setChatInput("");
    fetchData();
  };

  const deleteItem = async (id) => {
    await fetch(`http://127.0.0.1:8000/delete/${id}`, {
      method: "DELETE",
    });
    fetchData();
  };

  const updateItem = async (item) => {
    await fetch(
      `http://127.0.0.1:8000/update/${item.id}?doctor_name=${item.doctor_name}&notes=${item.notes}`,
      { method: "PUT" }
    );
    fetchData();
  };

  const handleSearch = async () => {
    if (!searchText.trim()) return;

    const res = await fetch(
      `http://127.0.0.1:8000/search?q=${searchText}`
    );
    const data = await res.json();

    setSearchResult(Array.isArray(data) ? data : []);
  };

  const getSummary = async () => {
    const res = await fetch("http://127.0.0.1:8000/summary");
    const data = await res.json();
    setSummary(data.summary || "");
  };

  const getInsights = async () => {
    const res = await fetch("http://127.0.0.1:8000/insights");
    const data = await res.json();
    setInsights(JSON.stringify(data, null, 2));
  };

  const getSuggestion = async () => {
    const res = await fetch("http://127.0.0.1:8000/suggestion");
    const data = await res.json();
    setSuggestion(data.suggestion || "");
  };

  const getClassification = async () => {
    const res = await fetch("http://127.0.0.1:8000/classify");
    const data = await res.json();
    setClassification(Array.isArray(data) ? data : []);
  };

  // ✅ USED NOW → no warning
  const uniqueDoctors = [...new Set(list.map((i) => i.doctor_name))];

  const card = {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  };

  const button = {
    padding: "10px 16px",
    border: "none",
    borderRadius: "6px",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    marginRight: "8px",
  };

  const input = {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    marginBottom: "10px",
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#e2e8f0" }}>
      
      {/* Sidebar */}
      <div style={{ width: "220px", background: "#0f172a", color: "#fff", padding: "20px" }}>
        <h2>MediConnect</h2>
        <p onClick={() => setPage("dashboard")} style={{cursor:"pointer"}}>Dashboard</p>
        <p onClick={() => setPage("interactions")} style={{cursor:"pointer"}}>Interactions</p>
        <p onClick={() => setPage("ai")} style={{cursor:"pointer"}}>AI Tools</p>
      </div>

      <div style={{ flex: 1, padding: "30px" }}>
        <h1>MediConnect AI CRM</h1>

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <>
            <div style={{ display: "flex", gap: "20px" }}>
              <div style={card}>
                <h3>Manual Entry</h3>
                <input style={input} value={doctor} onChange={(e) => setDoctor(e.target.value)} placeholder="Doctor Name" />
                <input style={input} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes" />
                <button style={button} onClick={saveManual}>Save</button>
              </div>

              <div style={card}>
                <h3>AI Chat</h3>
                <input style={input} value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Enter interaction" />
                <button style={{...button, background:"#16a34a"}} onClick={handleChat}>Send</button>
              </div>
            </div>

            <div style={{ ...card, marginTop: "20px" }}>
              <h3>AI Extracted Data</h3>
              {response ? (
                <>
                  <p><b>Doctor:</b> {response.doctor_name}</p>
                  <p><b>Notes:</b> {response.notes}</p>
                </>
              ) : "No data"}
            </div>
          </>
        )}

        {/* INTERACTIONS */}
        {page === "interactions" && (
          <>
            <div style={card}>
              <h3>Search</h3>
              <input style={input} onChange={(e) => setSearchText(e.target.value)} />
              <button style={button} onClick={handleSearch}>Search</button>

              {searchResult.map((i) => (
                <div key={i.id}>{i.doctor_name} - {i.notes}</div>
              ))}
            </div>

            <div style={{ ...card, marginTop: "20px" }}>
              <h3>Doctors (HCP)</h3>
              {uniqueDoctors.map((doc, i) => (
                <div key={i}>{doc}</div>
              ))}
            </div>

            <div style={{ ...card, marginTop: "20px" }}>
              <h3>All Interactions</h3>
              <table width="100%" border="1">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Doctor</th>
                    <th>Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((item, index) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>

                      <td>
                        <input
                          value={item.doctor_name}
                          onChange={(e) => {
                            const updated = [...list];
                            updated[index].doctor_name = e.target.value;
                            dispatch(setInteractions(updated));
                          }}
                        />
                      </td>

                      <td>
                        <input
                          value={item.notes}
                          onChange={(e) => {
                            const updated = [...list];
                            updated[index].notes = e.target.value;
                            dispatch(setInteractions(updated));
                          }}
                        />
                      </td>

                      <td>
                        <button style={button} onClick={() => updateItem(item)}>Update</button>
                        <button style={{ ...button, background: "#dc2626" }} onClick={() => deleteItem(item.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* AI */}
        {page === "ai" && (
          <>
            <div style={card}>
              <h3>Summary</h3>
              <button style={button} onClick={getSummary}>Generate</button>
              <p>{summary}</p>
            </div>

            <div style={{ ...card, marginTop: "20px" }}>
              <h3>Suggestion</h3>
              <button style={button} onClick={getSuggestion}>Get</button>
              <p>{suggestion}</p>
            </div>

            <div style={{ ...card, marginTop: "20px" }}>
              <h3>Insights</h3>
              <button style={button} onClick={getInsights}>Get</button>
              <pre>{insights}</pre>
            </div>

            <div style={{ ...card, marginTop: "20px" }}>
              <h3>Classification</h3>
              <button style={button} onClick={getClassification}>Run</button>
              {classification.map((item, i) => (
                <div key={i}>{item.doctor} - {item.tag}</div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;