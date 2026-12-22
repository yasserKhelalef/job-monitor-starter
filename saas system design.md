Design an AWS architecture for a multi-tenant SaaS platform. Customers upload CSV datasets and run
data validation, modeling, optimization and predictions. Each iteration has an independent model. Jobs
take 30 seconds to 30 minutes and may require substantial CPU or memory. Hundreds of users may
submit jobs simultaneously; customer data must be isolated and costs should scale with usage.