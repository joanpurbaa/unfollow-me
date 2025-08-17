import React, { useState, useCallback } from "react";
import {
	Upload,
	Users,
	UserMinus,
	BarChart3,
	ExternalLink,
	Star,
} from "lucide-react";

interface UserData {
	href: string;
	value: string;
	timestamp: number;
}

interface StringListItem {
	string_list_data: UserData[];
	title: string;
	media_list_data: unknown[];
}

interface DetailedUser {
	username: string;
	href: string;
	timestamp: number | null;
}

interface FileUploadProps {
	type: "following" | "followers";
	onFileLoad: (data: StringListItem[], type: string) => void;
	fileInfo: string;
	isActive: boolean;
}

interface UserItemProps {
	user: DetailedUser;
}

interface StatCardProps {
	icon: React.ReactNode;
	number: number;
	label: string;
	gradient: string;
}

const FileUploadBox: React.FC<FileUploadProps> = ({
	type,
	onFileLoad,
	fileInfo,
	isActive,
}) => {
	const [isDragOver, setIsDragOver] = useState(false);

	const handleFileChange = useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			const file = event.target.files?.[0];
			if (!file) return;

			const reader = new FileReader();
			reader.onload = (e) => {
				try {
					const jsonData = JSON.parse(e.target?.result as string);

					let processedData: StringListItem[];

					if (type === "following") {
						if (Array.isArray(jsonData)) {
							processedData = jsonData;
						} else if (jsonData.relationships_following) {
							processedData = jsonData.relationships_following;
						} else {
							throw new Error("Format following tidak valid");
						}
					} else {
						if (Array.isArray(jsonData)) {
							processedData = jsonData;
						} else {
							throw new Error("Format followers tidak valid");
						}
					}

					onFileLoad(processedData, type);
				} catch (error) {
					alert(`Error membaca file ${type}: ${(error as Error).message}`);
					console.error("Error parsing JSON:", error);
				}
			};
			reader.readAsText(file);
		},
		[type, onFileLoad]
	);

	const handleDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			setIsDragOver(false);

			const files = e.dataTransfer.files;
			if (files.length > 0) {
				const file = files[0];
				if (file.type === "application/json" || file.name.endsWith(".json")) {
					const fakeEvent = {
						target: { files: [file] },
					} as unknown as React.ChangeEvent<HTMLInputElement>;
					handleFileChange(fakeEvent);
				} else {
					alert("Mohon upload file JSON saja");
				}
			}
		},
		[handleFileChange]
	);

	const handleDragOver = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragOver(true);
	}, []);

	const handleDragLeave = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragOver(false);
	}, []);

	const icon =
		type === "following" ? (
			<Upload className="w-16 h-16 text-blue-500" />
		) : (
			<Upload className="w-16 h-16 text-blue-600 rotate-180" />
		);
	const title =
		type === "following" ? "Upload File Following" : "Upload File Followers";

	return (
		<div
			className={`border-4 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer relative overflow-hidden ${
				isDragOver
					? "border-blue-500 bg-blue-50 scale-105"
					: isActive
					? "border-green-500 bg-green-50"
					: "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
			}`}
			onClick={() => document.getElementById(`${type}File`)?.click()}
			onDrop={handleDrop}
			onDragOver={handleDragOver}
			onDragLeave={handleDragLeave}>
			<div
				className={`mb-6 transition-all duration-300 flex justify-center ${
					isDragOver ? "scale-110" : isActive ? "text-green-500" : "text-gray-400"
				}`}>
				{icon}
			</div>
			<div className="text-xl font-semibold text-gray-700 mb-3">{title}</div>
			<div
				className={`font-medium text-sm ${
					isActive ? "text-green-600" : "text-gray-500"
				}`}>
				{fileInfo}
			</div>
			<div className="text-xs text-gray-400 mt-2">
				Drag & drop atau klik untuk upload
			</div>
			<input
				type="file"
				id={`${type}File`}
				accept=".json"
				className="hidden"
				onChange={handleFileChange}
			/>
		</div>
	);
};

const StatCard: React.FC<StatCardProps> = ({
	icon,
	number,
	label,
	gradient,
}) => (
	<div
		className={`${gradient} text-white p-6 rounded-2xl text-center shadow-lg`}>
		<div className="flex justify-center mb-2">{icon}</div>
		<div className="text-4xl font-bold mb-1">{number}</div>
		<div className="text-sm opacity-90">{label}</div>
	</div>
);

const UserItem: React.FC<UserItemProps> = ({ user }) => {
	return (
		<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 p-4 bg-gray-50 rounded-xl transition-all duration-300 hover:bg-gray-100  border-l-4 border-red-400">
			<div className="font-semibold text-gray-800 text-lg">@{user.username}</div>
			<a
				href={user.href}
				target="_blank"
				rel="noopener noreferrer"
				className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all duration-300 hover:scale-105 hover:shadow-lg flex items-center gap-2">
				Kunjungi <ExternalLink className="w-4 h-4" />
			</a>
		</div>
	);
};

const Home: React.FC = () => {
	const [followingData, setFollowingData] = useState<StringListItem[] | null>(
		null
	);
	const [followersData, setFollowersData] = useState<StringListItem[] | null>(
		null
	);
	const [followingInfo, setFollowingInfo] = useState(
		"Pilih file JSON following"
	);
	const [followersInfo, setFollowersInfo] = useState(
		"Pilih file JSON followers"
	);
	const [results, setResults] = useState<{
		following: number;
		followers: number;
		notFollowingBack: DetailedUser[];
	} | null>(null);

	const handleFileLoad = useCallback((data: StringListItem[], type: string) => {
		if (type === "following") {
			setFollowingData(data);
			setFollowingInfo(`✅ File loaded (${data.length} following)`);
		} else {
			setFollowersData(data);
			setFollowersInfo(`✅ File loaded (${data.length} followers)`);
		}
	}, []);

	const extractUsernames = useCallback((data: StringListItem[]): Set<string> => {
		const usernames = new Set<string>();

		data.forEach((item) => {
			if (item.string_list_data && Array.isArray(item.string_list_data)) {
				item.string_list_data.forEach((user) => {
					if (user.value) {
						usernames.add(user.value.toLowerCase());
					}
				});
			}
		});

		return usernames;
	}, []);

	const getDetailedUsers = useCallback(
		(data: StringListItem[]): DetailedUser[] => {
			const users: DetailedUser[] = [];

			data.forEach((item) => {
				if (item.string_list_data && Array.isArray(item.string_list_data)) {
					item.string_list_data.forEach((user) => {
						if (user.value) {
							users.push({
								username: user.value,
								href: user.href || `https://www.instagram.com/${user.value}`,
								timestamp: user.timestamp || null,
							});
						}
					});
				}
			});

			return users;
		},
		[]
	);

	const analyzeFollows = useCallback(() => {
		if (!followingData || !followersData) {
			alert("Mohon upload kedua file terlebih dahulu");
			return;
		}

		const followingUsernames = extractUsernames(followingData);
		const followersUsernames = extractUsernames(followersData);
		const followingUsers = getDetailedUsers(followingData);

		const notFollowingBack = followingUsers.filter(
			(user) => !followersUsernames.has(user.username.toLowerCase())
		);

		notFollowingBack.sort((a, b) => a.username.localeCompare(b.username));

		setResults({
			following: followingUsernames.size,
			followers: followersUsernames.size,
			notFollowingBack,
		});
	}, [followingData, followersData, extractUsernames, getDetailedUsers]);

	const canAnalyze = followingData && followersData;

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-600 to-purple-800 p-2 sm:p-5">
			<div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
				<div className="bg-gradient-to-r from-red-400 to-orange-500 text-white p-5 sm:p-8 text-center">
					<h1 className="text-xl sm:text-4xl font-bold mb-2 flex items-center justify-center gap-3">
						📱 Instagram Follow Back Checker
					</h1>
					<p className="text-sm sm:text-lg opacity-90">
						Cek siapa yang tidak follow back akun Instagram kamu
					</p>
				</div>

				<div className="p-5 sm:p-10">
					<div className="grid md:grid-cols-2 gap-8 mb-10">
						<FileUploadBox
							type="following"
							onFileLoad={handleFileLoad}
							fileInfo={followingInfo}
							isActive={!!followingData}
						/>
						<FileUploadBox
							type="followers"
							onFileLoad={handleFileLoad}
							fileInfo={followersInfo}
							isActive={!!followersData}
						/>
					</div>

					<div className="text-center mb-10">
						<button
							onClick={analyzeFollows}
							disabled={!canAnalyze}
							className={`px-10 py-4 rounded-full text-sm sm:text-lg font-semibold transition-all duration-300 flex items-center gap-3 mx-auto ${
								canAnalyze
									? "bg-gradient-to-r from-green-500 to-green-600 text-white hover:-translate-y-1 hover:shadow-xl"
									: "bg-gray-300 text-gray-500 cursor-not-allowed"
							}`}>
							<BarChart3 className="w-5 h-5" />
							🔍 Analisis Follow Back
						</button>
					</div>

					{results && (
						<div className="space-y-8">
							<div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
								<StatCard
									icon={<Users className="w-8 h-8" />}
									number={results.following}
									label="Following"
									gradient="bg-gradient-to-br from-blue-500 to-blue-600"
								/>
								<StatCard
									icon={<Users className="w-8 h-8" />}
									number={results.followers}
									label="Followers"
									gradient="bg-gradient-to-br from-purple-500 to-purple-600"
								/>
								<StatCard
									icon={<UserMinus className="w-8 h-8" />}
									number={results.notFollowingBack.length}
									label="Tidak Follow Back"
									gradient="bg-gradient-to-br from-red-500 to-pink-600"
								/>
							</div>

							<div className="bg-white rounded-2xl p-5 sm:p-8 shadow-lg">
								<h3 className="text-lg sm:text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
									<UserMinus className="w-6 h-6 text-red-500" />
									🚫 Yang Tidak Follow Back
								</h3>

								<div className="space-y-4 max-h-96 overflow-y-auto">
									{results.notFollowingBack.length === 0 ? (
										<div className="text-center py-16 text-gray-500">
											<Star className="w-20 h-20 mx-auto mb-4 opacity-50" />
											<h3 className="text-xl font-semibold mb-2">Selamat! 🎉</h3>
											<p>Semua orang yang kamu follow sudah follow back!</p>
										</div>
									) : (
										results.notFollowingBack.map((user, index) => (
											<UserItem key={index} user={user} />
										))
									)}
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default Home;
