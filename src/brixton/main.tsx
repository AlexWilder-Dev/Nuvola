import { mount } from '../shared/client'
import '../venue/venue.css'
import './brixton.css'
import { VenueApp } from '../venue/App'

mount('brixton', () => <VenueApp id="brixton" />)
