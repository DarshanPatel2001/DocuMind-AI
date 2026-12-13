"""Run a small, reproducible smoke benchmark via the guest API."""
from fastapi.testclient import TestClient
from main import app

cases = [
    ("How did revenue perform in Q3?", "report", 2, "$4.8 million"),
    ("How many new customers were added?", "report", 3, "142"),
    ("What are the Q4 priorities?", "strategy", 1, "Germany"),
    ("How many customers were surveyed?", "research", 1, "480"),
    ("What was the net revenue retention?", "report", 3, "112%"),
]

if __name__ == "__main__":
    client=TestClient(app)
    totals=[0,0,0]
    for q,doc,page,expected in cases:
        res=client.post("/api/ask",json={"question":q,"ids":["report","strategy","research"]})
        res.raise_for_status()
        data=res.json()
        ranked=[(s["id"],s["page"]) for s in data["sources"]]
        metrics=[(doc,page) in ranked[:1],(doc,page) in ranked[:3],expected.lower() in data["answer"].lower()]
        totals=[a+b for a,b in zip(totals,metrics)]
        print(q,ranked,data["answer"])
    for name,n in zip(["Hit@1","Hit@3","Expected answer substring"],totals):
        print(name,n,"/",len(cases))
