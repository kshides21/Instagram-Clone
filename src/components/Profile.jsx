import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Navbar from "./Navbar";
import { useStateValue } from "../StateProvider";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import db from "../firebase";

function Profile() {
  const [{ user }] = useStateValue();
  const [allPost, setAllPost] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      const q = query(
        collection(db, "posts"),
        where("userName", "==", user?.userName),
      );

      const querySnapshot = await getDocs(q);

      setAllPost(querySnapshot.docs)
    };

    fetchPosts();
  });

  return (
    <Container>
      <Navbar />
      <Main>
        <UserProfile>
          <div className="user__img">
            <img
              src={user?.photoURL === null ? "./user_pic.png" : user?.photoURL}
              alt=""
            />
          </div>
          <h2>{user?.userName}</h2>
        </UserProfile>
        <PostContainer>
          {allPost.map((post) => (
            <Post>
              <img
                src={post.data().imageURL}
                alt=""
              />
            </Post>
          ))}
        </PostContainer>
      </Main>
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  margin-top: 80px;
`;

const Main = styled.main`
  margin: auto;
  height: fit-content;
  padding: 10px;
  max-width: 935px;
  z-index: -100;
`;

const UserProfile = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    border-bottom: 1px solid lightgray;
    padding-bottom: 40px;

    .user__img {
        margin-right: 30px;
        z-index: 1;
        
    img {
        border-radius: 50%;
        width: 155px;
        height: 155px;
    }

    h2 {
    font-size: 26px;
    font-weight: 200px;
    letter-spacing: 1.5px;
    }
`;

const PostContainer = styled.div`
    display: grid;
    grid-template-columns: repeat(3, minmax(159px, 293px));
    grid-gap: 20px;
    justify-content: center;

    @media(max-width: 510px) (
    grid-gap: 4px;
    )
`;

const Post = styled.div`
  width: 100%;
  cursor: pointer;
  border: 1px solid lightgray;
  display: flex;
  align-items: center;

  img {
    width: 100%;
  }
  &:hover {
    filter: opacity(0.85);
  }
`;

export default Profile;
