import { useEffect, useState } from 'react'
import styled from 'styled-components'
import {
  Routes,
  Route,
  Link,
  useNavigate,
  useParams
} from 'react-router-dom'
import BlogView from './components/BlogView'
import Blog from './components/Blog'
import blogService from './services/blogs'
import loginService from './services/login'
import Notification from './components/Notification'
import Togglable from './components/Togglable'
import BlogForm from './components/BlogForm'

const LoginContainer = styled.div`
  max-width: 420px;
  margin-top: 20px;
`

const LoginFormElement = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  border: 1px solid #cccccc;
  border-radius: 8px;
  background: #f7f7f7;
`

const LoginField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const LoginInput = styled.input`
  padding: 8px;
  border: 1px solid #999999;
  border-radius: 4px;
  font-size: 16px;
`

const LoginButton = styled.button`
  width: fit-content;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background: #1976d2;
  color: white;
  cursor: pointer;

  &:hover {
    background: #125ca1;
  }
`

const Page = styled.div`
  min-height: 100vh;
  padding: 24px;
  background: #f4f6f8;
  color: #1f2937;
  font-family: Arial, sans-serif;
`

const Navigation = styled.nav`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  margin-bottom: 24px;
  border-radius: 8px;
  background: #1f2937;
  color: white;
`

const NavigationLink = styled(Link)`
  color: white;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const LoggedUser = styled.span`
  margin-left: auto;
`

const LogoutButton = styled.button`
  margin-left: 8px;
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  background: #ef4444;
  color: white;
  cursor: pointer;

  &:hover {
    background: #dc2626;
  }
`

const Content = styled.main`
  max-width: 900px;
  margin: 0 auto;
`

const BlogListItem = styled.div`
  margin-bottom: 10px;
  padding: 14px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
`

const BlogLink = styled(Link)`
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const LoginForm = ({
  handleLogin,
  username,
  password,
  setUsername,
  setPassword
}) => (
  <LoginContainer>
    <h2>log in to application</h2>

    <LoginFormElement onSubmit={handleLogin}>
      <LoginField>
        <label htmlFor="username">username</label>
        <LoginInput
          id="username"
          type="text"
          value={username}
          name="Username"
          onChange={({ target }) => setUsername(target.value)}
        />
      </LoginField>

      <LoginField>
        <label htmlFor="password">password</label>
        <LoginInput
          id="password"
          type="password"
          value={password}
          name="Password"
          onChange={({ target }) => setPassword(target.value)}
        />
      </LoginField>

      <LoginButton type="submit">login</LoginButton>
    </LoginFormElement>
  </LoginContainer>
)

const BlogPage = ({
  blogs,
  user,
  updateBlog,
  removeBlog
}) => {
  const id = useParams().id
  const blog = blogs.find((blog) => blog.id === id)

  return (
    <BlogView
      blog={blog}
      loggedUser={user}
      updateBlog={updateBlog}
      removeBlog={removeBlog}
    />
  )
}

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notificationMessage, setNotificationMessage] = useState(null)
  const [notificationType, setNotificationType] = useState('success')

  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then((blogs) => {
      setBlogs(blogs)
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')

    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const user = await loginService.login({
        username,
        password
      })

      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(user)
      )

      blogService.setToken(user.token)
      setUser(user)
      setUsername('')
      setPassword('')
      navigate('/')
    } catch {
      setNotificationMessage('wrong username or password')
      setNotificationType('error')

      setTimeout(() => {
        setNotificationMessage(null)
      }, 5000)
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const addBlog = async (blogObject) => {
    try {
      const newBlog = await blogService.create(blogObject)

      const blogWithUser = {
        ...newBlog,
        user
      }

      setBlogs(blogs.concat(blogWithUser))

      setNotificationMessage(
        `a new blog ${newBlog.title} by ${newBlog.author} added`
      )
      setNotificationType('success')

      setTimeout(() => {
        setNotificationMessage(null)
      }, 5000)
      navigate('/')
    } catch {
      setNotificationMessage('blog creation failed')
      setNotificationType('error')

      setTimeout(() => {
        setNotificationMessage(null)
      }, 5000)
    }
  }

  const updateBlog = async (blog) => {
    try {
      const blogToUpdate = {
        title: blog.title,
        author: blog.author,
        url: blog.url,
        likes: blog.likes + 1,
        user: blog.user?.id
      }

      const returnedBlog = await blogService.update(
        blog.id,
        blogToUpdate
      )

      const updatedBlog = {
        ...returnedBlog,
        user: blog.user
      }

      setBlogs(
        blogs.map((currentBlog) =>
          currentBlog.id === blog.id
            ? updatedBlog
            : currentBlog
        )
      )
    } catch {
      setNotificationMessage('liking blog failed')
      setNotificationType('error')

      setTimeout(() => {
        setNotificationMessage(null)
      }, 5000)
    }
  }

  const removeBlog = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}?`
    )

    if (!confirmed) {
      return
    }

    try {
      await blogService.remove(blog.id)

      setBlogs(blogs.filter((currentBlog) => currentBlog.id !== blog.id))

      setNotificationMessage(
        `blog ${blog.title} by ${blog.author} removed`
      )
      setNotificationType('success')

      setTimeout(() => {
        setNotificationMessage(null)
      }, 5000)

      navigate('/')
    } catch {
      setNotificationMessage('removing blog failed')
      setNotificationType('error')

      setTimeout(() => {
        setNotificationMessage(null)
      }, 5000)
    }
  }


  const blogList = (
    <div>
      <h2>blogs</h2>

      {[...blogs]
        .sort((a, b) => b.likes - a.likes)
        .map((blog) => (
          <BlogListItem key={blog.id} className="blog">
            <BlogLink to={`/blogs/${blog.id}`}>
              {blog.title} {blog.author}
            </BlogLink>
          </BlogListItem>
        ))}
    </div>
  )


  return (
    <Page>
      <Navigation>
        <NavigationLink to="/">blogs</NavigationLink>

        {user && (
          <NavigationLink to="/create">
            create
          </NavigationLink>
        )}

        {!user ? (
          <NavigationLink to="/login">
            login
          </NavigationLink>
        ) : (
          <LoggedUser>
            {user.name} logged in
            <LogoutButton onClick={handleLogout}>
              logout
            </LogoutButton>
          </LoggedUser>
        )}
      </Navigation>

      <Content>
        <Notification
          message={notificationMessage}
          type={notificationType}
        />

        <Routes>
          <Route path="/" element={blogList} />

          <Route
            path="/blogs/:id"
            element={
              <BlogPage
                blogs={blogs}
                user={user}
                updateBlog={updateBlog}
                removeBlog={removeBlog}
              />
            }
          />

          <Route
            path="/create"
            element={
              user ? (
                <BlogForm createBlog={addBlog} />
              ) : (
                <LoginForm
                  handleLogin={handleLogin}
                  username={username}
                  password={password}
                  setUsername={setUsername}
                  setPassword={setPassword}
                />
              )
            }
          />

          <Route
            path="/login"
            element={
              user ? (
                blogList
              ) : (
                <LoginForm
                  handleLogin={handleLogin}
                  username={username}
                  password={password}
                  setUsername={setUsername}
                  setPassword={setPassword}
                />
              )
            }
          />
        </Routes>
      </Content>
    </Page>
  )
}

export default App