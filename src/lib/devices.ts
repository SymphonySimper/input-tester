/** One tab per device. To add one, create its route and list it here. Icons are 20 by 20 outlines. */
export const devices = [
	{
		path: '/',
		label: 'Mouse',
		icon: 'M10 2.5a5 5 0 0 1 5 5v5a5 5 0 0 1-10 0v-5a5 5 0 0 1 5-5zM10 6v2.5'
	},
	{
		path: '/keyboard',
		label: 'Keyboard',
		icon: 'M4 5h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM5.5 8.5h.01M8.5 8.5h.01M11.5 8.5h.01M14.5 8.5h.01M7 11.75h6'
	}
] as const;
