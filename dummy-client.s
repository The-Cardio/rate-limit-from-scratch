const SERVER_URL = "http://localhost:3000";
const RATE_LIMIT = 20;
const REQUEST_COUNT = RATE_LIMIT + 5;

const responses = await Promise.all(
	Array.from({ length: REQUEST_COUNT }, (_, index) => {
		const requestNumber = index + 1;

		return fetch(SERVER_URL, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ message: "hi", requestNumber }),
		});
	}),
);

const requestMatrix: Array<Array<string | number>> = [
	["Request", ...responses.map((_, index) => index + 1)],
	["Status", ...responses.map((response) => response.status)],
	[
		"Result",
		...responses.map((response) =>
			response.status === 429 ? "RATE LIMITED" : "ALLOWED",
		),
	],
];

console.table(requestMatrix);