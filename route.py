
from fastapi import FastAPI
import s3
import db
from optimization import run_optimization

app = FastAPI()

@app.post("/iterations/{iteration_id}/optimize")
async def optimize(iteration_id: str, tenant_id: str):
 iteration = db.get_iteration(iteration_id)
 dataset = s3.load_dataset(iteration["dataset_key"])
 result = run_optimization(dataset)
 s3.save_result(
 f"{tenant_id}/{iteration_id}/result.json",
 result
 )
 db.update_iteration(
 iteration_id, {"status": "completed"}
 )
 return {"result": result}