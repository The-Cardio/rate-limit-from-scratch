import type { IncomingMessage } from "node:http";
import express from "express";

const PORT = 3000;

const lastestRequestDate = new Date();

function resetMiliSeconds(date: Date) {
	date.setMilliseconds(0);
	return date;
}
type TimestampType = string;

function rateLimiting(maxRange: number, maxRequests: number) {
	let leftPointer = 0;
	const requestsQueue: Array<Record<TimestampType, IncomingMessage[]>> = [];

	return (req: IncomingMessage) => {
		const currentRequestDate = new Date(req.headers.date ?? Date.now());
		const currentSecs = currentRequestDate.getSeconds();
		const latestRequests = requestsQueue[requestsQueue.length - 1];

		if (requestsQueue.length === 0 || !latestRequests?.[currentSecs]) {
			requestsQueue.push({ [currentSecs]: [req] });
		} else {
			latestRequests[currentSecs].push(req);
		}

		if (
			resetMiliSeconds(currentRequestDate) >
			resetMiliSeconds(lastestRequestDate)
		) {
			const nextPointer =
				currentRequestDate.getSeconds() - lastestRequestDate.getSeconds();

			leftPointer = nextPointer - 1;
		}

		for (
			let index = leftPointer;
			index <= leftPointer + maxRange - 1;
			index++
		) {
			const bucket = requestsQueue[index];

			for (const requests of Object.values(bucket ?? {})) {
				const requestSize = requests.length;

				if (requestSize > maxRequests) {
					return true;
				}
			}
		}

		return false;
	};
}
const app = express();

app.use(express.json());
const rateLimitFn = rateLimiting(100, 20);

app.use((req, res) => {
	const isRateLimited = rateLimitFn(req);

	if (isRateLimited) {
		res.status(429).json({ message: "Too Many Requests" });
		return;
	}

	res.status(200).json({ message: "Request allowed" });
});

app.listen(PORT, () => {
	console.log(`🚀 Server running dynamically at http://localhost:${PORT}/`);
});
