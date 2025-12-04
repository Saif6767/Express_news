import React from "react";
import PostForm from "../components/PostForm";
import "../styles/CreatePost.css";

export default function CreatePostPage() {
	return (
		<div className="create-page">
			<header className="snews-header">
				<h1>समाचार / शोकसंदेश सबमिशन</h1>
				<p>यहाँ आप समाचार या शोकसंदेश सबमिट कर सकते हैं। प्रशासन अनुमोदन के बाद प्रकाशित होगा।</p>
			</header>

			<main>
				<PostForm />
			</main>
		</div>
	);
}
