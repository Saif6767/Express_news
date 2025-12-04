import React, { useState, ChangeEvent } from "react";
import "../styles/CreatePost.css";

type PostType = "samachar" | "shokhsandesh";

export default function PostForm() {
	const [type, setType] = useState<PostType>("samachar");

	// common
	const [description, setDescription] = useState("");
	const [image, setImage] = useState<File | null>(null);
	const [imagePreview, setImagePreview] = useState<string | null>(null);

	// samachar
	const [shirshak, setShirshak] = useState("");
	const [rajya, setRajya] = useState("");
	const [sahar, setSahar] = useState("");
	const [video, setVideo] = useState<File | null>(null);
	const [videoPreview, setVideoPreview] = useState<string | null>(null);

	// shokhsandesh
	const [puraNaam, setPuraNaam] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [janmTithi, setJanmTithi] = useState("");
	const [shokhSandesh, setShokhSandesh] = useState("");

	const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
		const f = e.target.files?.[0] ?? null;
		setImage(f);
		setImagePreview(f ? URL.createObjectURL(f) : null);
	};

	const handleVideo = (e: ChangeEvent<HTMLInputElement>) => {
		const f = e.target.files?.[0] ?? null;
		setVideo(f);
		setVideoPreview(f ? URL.createObjectURL(f) : null);
	};

	const resetForm = () => {
		setDescription("");
		setImage(null); setImagePreview(null);
		setShirshak(""); setRajya(""); setSahar(""); setVideo(null); setVideoPreview(null);
		setPuraNaam(""); setPhone(""); setEmail(""); setJanmTithi(""); setShokhSandesh("");
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Check login from localStorage
		const isLoggedIn = !!localStorage.getItem("accessToken");
		if (!isLoggedIn) {
			window.open("पोस्ट या शोकसंदेश बनाने के लिए कृपया पहले लॉगिन करें।", "Alert", "width=400,height=200");
			return;
		}

		const fd = new FormData();
		fd.append("type", type);
		fd.append("status", "pending");
		fd.append("description", description);
		if (image) fd.append("image", image);

		if (type === "samachar") {
			fd.append("title", shirshak);
			fd.append("state", rajya);
			fd.append("city", sahar);
			if (video) fd.append("video", video);
		} else {
			fd.append("puraNaam", puraNaam);
			fd.append("phone", phone);
			fd.append("email", email);
			fd.append("janmTithi", janmTithi);
			fd.append("shokhSandesh", shokhSandesh);
		}

		try {
			const res = await fetch("/api/posts", { method: "POST", body: fd });
			if (!res.ok) throw new Error("Network error");
			alert("आपका पोस्ट सबमिट हो गया है। प्रशासन से अनुमोदन के बाद प्रकाशित होगा।");
			resetForm();
		} catch {
			alert("सबमिशन में त्रुटि हुई। कृपया पुनः प्रयास करें।");
		}
	};

	return (
		<form className="snews-form" onSubmit={handleSubmit}>
			<h2 className="snews-title">नया पोस्ट बनाएं</h2>

			<label>पोस्ट प्रकार</label>
			<select value={type} onChange={(e) => setType(e.target.value as PostType)}>
				<option value="samachar">समाचार पोस्ट</option>
				<option value="shokhsandesh">शोकसंदेश</option>
			</select>

			{type === "samachar" && (
				<div className="section">
					<label>शीर्षक</label>
					<input value={shirshak} onChange={e => setShirshak(e.target.value)} required />

					<label>राज्य</label>
					<input value={rajya} onChange={e => setRajya(e.target.value)} required />

					<label>शहर / स्थान</label>
					<input value={sahar} onChange={e => setSahar(e.target.value)} required />

					<label>वीडियो (वैकल्पिक)</label>
					<input type="file" accept="video/*" onChange={handleVideo} />
					{videoPreview && <video className="preview" src={videoPreview} controls />}
				</div>
			)}

			{type === "shokhsandesh" && (
				<div className="section">
					<label>पूरा नाम</label>
					<input value={puraNaam} onChange={e => setPuraNaam(e.target.value)} required />

					<label>फ़ोन नंबर</label>
					<input value={phone} onChange={e => setPhone(e.target.value)} required />

					<label>ईमेल</label>
					<input type="email" value={email} onChange={e => setEmail(e.target.value)} />

					<label>जन्म तिथि</label>
					<input type="date" value={janmTithi} onChange={e => setJanmTithi(e.target.value)} />

					<label>शोख संदेश</label>
					<textarea value={shokhSandesh} onChange={e => setShokhSandesh(e.target.value)} required />
				</div>
			)}

			<label>विवरण</label>
			<textarea value={description} onChange={e => setDescription(e.target.value)} required />

			<label>छवि (चवि)</label>
			<input type="file" accept="image/*" onChange={handleImage} />
			{imagePreview && <img className="preview" src={imagePreview} alt="preview" />}

			<button type="submit" className="snews-submit">सबमिट करें (अनुमोदन हेतु)</button>
		</form>
	);
}