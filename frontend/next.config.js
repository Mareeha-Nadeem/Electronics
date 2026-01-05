/** @type {import('next').NextConfig} */
const nextConfig = {
	images: {
		// Allow product images served from Supabase storage
		domains: ['mjeqrfkesqgheynybtta.supabase.co'],
	},
};

module.exports = nextConfig;
